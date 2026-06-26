#include "ModtranProcessRunner.h"

#include <QDir>
#include <QEventLoop>
#include <QFileInfo>
#include <QProcess>
#include <QProcessEnvironment>
#include <QThread>
#include <QTimer>

ModtranProcessRunner::ModtranProcessRunner(QObject* parent) : QObject(parent) {}

void ModtranProcessRunner::start(const QString& executablePath, const QString& workingDirectory) {
    QFileInfo exeInfo(executablePath);
    if (!exeInfo.exists()) {
        emit finished(false, QStringLiteral("找不到可执行文件：%1").arg(executablePath));
        return;
    }

    QDir dir(workingDirectory);
    if (!dir.exists()) {
        emit finished(false, QStringLiteral("工作目录不存在：%1").arg(workingDirectory));
        return;
    }

    emit logMessage(QStringLiteral("工作目录: ") + QDir::toNativeSeparators(workingDirectory));
    emit logMessage(QStringLiteral("启动: ") + executablePath);

    QThread* thread = QThread::create([this, executablePath, workingDirectory]() {
        QProcess proc;
        QProcessEnvironment env = QProcessEnvironment::systemEnvironment();
        const QString binPath = QFileInfo(executablePath).absolutePath();
        env.insert(QStringLiteral("PATH"), binPath + QLatin1String(";") + env.value(QStringLiteral("PATH")));
        proc.setProcessEnvironment(env);
        proc.setWorkingDirectory(workingDirectory);
        proc.setProgram(executablePath);
        proc.setArguments({});

        QObject::connect(&proc, &QProcess::readyReadStandardOutput, &proc, [this, &proc]() {
            const QString text = QString::fromLocal8Bit(proc.readAllStandardOutput());
            QTimer::singleShot(0, this, [this, text]() {
                for (const QString& line : text.split(QLatin1Char('\n'))) {
                    const QString t = line.trimmed();
                    if (!t.isEmpty()) {
                        emit logMessage(t);
                    }
                }
            });
        });
        QObject::connect(&proc, &QProcess::readyReadStandardError, &proc, [this, &proc]() {
            const QString text = QString::fromLocal8Bit(proc.readAllStandardError());
            QTimer::singleShot(0, this, [this, text]() {
                for (const QString& line : text.split(QLatin1Char('\n'))) {
                    const QString t = line.trimmed();
                    if (!t.isEmpty()) {
                        emit logMessage(t);
                    }
                }
            });
        });

        proc.start();
        if (!proc.waitForStarted(20000)) {
            const QString err = QStringLiteral("无法启动进程：%1").arg(proc.errorString());
            QTimer::singleShot(0, this, [this, err]() { emit finished(false, err); });
            return;
        }

        QEventLoop loop;
        QObject::connect(&proc, QOverload<int, QProcess::ExitStatus>::of(&QProcess::finished), &loop, &QEventLoop::quit);
        loop.exec();

        const bool crashed = (proc.exitStatus() == QProcess::CrashExit);
        const int code = proc.exitCode();
        QTimer::singleShot(0, this, [this, crashed, code]() {
            if (crashed) {
                emit finished(false, QStringLiteral("进程异常退出。"));
            } else if (code != 0) {
                emit finished(false, QStringLiteral("MODTRAN 退出码：%1").arg(code));
            } else {
                emit finished(true, QStringLiteral("计算完成。请在工作目录查看 tape6、tape7 等输出文件。"));
            }
        });
    });

    connect(thread, &QThread::finished, thread, &QObject::deleteLater);
    thread->start();
}
