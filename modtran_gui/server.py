import os
import threading
import time
import uuid
from pathlib import Path
from typing import Dict, Any

from flask import Flask, send_from_directory, request, jsonify
import subprocess


BASE_DIR = Path(__file__).resolve().parent
WEB_DIR = BASE_DIR / "web"

# 请按需修改为你本机的 MODTRAN 5.2.1 可执行文件路径
MODTRAN_EXE = os.environ.get("MODTRAN_EXE", r"C:\PcModWin5\Bin\Mod5.2.1.0.exe")

app = Flask(__name__, static_folder=str(WEB_DIR), static_url_path="")


jobs: Dict[str, Dict[str, Any]] = {}
jobs_lock = threading.Lock()


def _job_thread(job_id: str, work_dir: Path) -> None:
    with jobs_lock:
        job = jobs.get(job_id)
    if not job:
        return

    exe = job["exe"]

    proc = subprocess.Popen(
        [exe],
        cwd=str(work_dir),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="ignore",
    )

    job["proc"] = proc

    def _reader(stream, key):
        for line in stream:
            line = line.rstrip("\n")
            if not line:
                continue
            with jobs_lock:
                job = jobs.get(job_id)
                if not job:
                    return
                job[key].append(line)
                if len(job[key]) > 500:
                    job[key] = job[key][-500:]

    t_out = threading.Thread(target=_reader, args=(proc.stdout, "stdout"), daemon=True)
    t_err = threading.Thread(target=_reader, args=(proc.stderr, "stderr"), daemon=True)
    t_out.start()
    t_err.start()

    proc.wait()

    with jobs_lock:
        job = jobs.get(job_id)
        if job:
            job["exit_code"] = proc.returncode
            job["finished"] = True


def _estimate_progress(work_dir: Path) -> int:
    tape6 = work_dir / "tape6"
    tape7 = work_dir / "tape7"
    size = 0
    if tape6.exists():
        size += tape6.stat().st_size
    if tape7.exists():
        size += tape7.stat().st_size
    if size <= 0:
        return 5
    # 与 Qt GUI 类似：文件越大，进度越靠近 95%
    base = 8
    span = 87
    est = base + min(span, size // 512)
    return int(min(95, max(5, est)))


@app.after_request
def add_cors(resp):
    # 若仅本机使用，可留空；这里开放以便将来扩展
    resp.headers.setdefault("Access-Control-Allow-Origin", "*")
    resp.headers.setdefault("Access-Control-Allow-Headers", "Content-Type")
    resp.headers.setdefault("Access-Control-Allow-Methods", "GET,POST,OPTIONS")
    return resp


@app.route("/")
def root():
    # 默认进入 SE 风格页面
    return send_from_directory(app.static_folder, "se.html")


@app.route("/api/run", methods=["POST"])
def api_run():
    data = request.get_json(force=True, silent=True) or {}
    work_dir = data.get("workDir")
    tape5_text = data.get("tape5Text", "")

    if not work_dir:
        return jsonify({"error": "workDir 不能为空"}), 400

    exe = MODTRAN_EXE
    if not exe or not Path(exe).is_file():
        return jsonify({"error": f"找不到 MODTRAN 可执行文件，请在 server.py 中修改 MODTRAN_EXE（当前: {exe!r})"}), 500

    wd_path = Path(work_dir)
    try:
        wd_path.mkdir(parents=True, exist_ok=True)
    except Exception as e:
        return jsonify({"error": f"无法创建或访问工作目录 {work_dir}: {e}"}), 400

    if tape5_text:
        try:
            (wd_path / "tape5").write_text(tape5_text, encoding="utf-8")
        except Exception as e:
            return jsonify({"error": f"写入 tape5 失败: {e}"}), 500

    job_id = uuid.uuid4().hex
    with jobs_lock:
        jobs[job_id] = {
            "exe": exe,
            "work_dir": str(wd_path),
            "created_at": time.time(),
            "finished": False,
            "exit_code": None,
            "stdout": [],
            "stderr": [],
        }

    t = threading.Thread(target=_job_thread, args=(job_id, wd_path), daemon=True)
    t.start()

    return jsonify({"jobId": job_id})


@app.route("/api/status/<job_id>")
def api_status(job_id: str):
    with jobs_lock:
        job = jobs.get(job_id)
        if not job:
            return jsonify({"error": "未知任务"}), 404
        work_dir = Path(job["work_dir"])
        exit_code = job["exit_code"]
        finished = job["finished"]
        stdout_tail = job["stdout"][-50:]
        stderr_tail = job["stderr"][-50:]

    if finished:
        progress = 100
    else:
        progress = _estimate_progress(work_dir)

    return jsonify(
        {
            "jobId": job_id,
            "workDir": str(work_dir),
            "running": not finished,
            "exitCode": exit_code,
            "progress": progress,
            "stdout": stdout_tail,
            "stderr": stderr_tail,
        }
    )


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="127.0.0.1", port=port, debug=False)

