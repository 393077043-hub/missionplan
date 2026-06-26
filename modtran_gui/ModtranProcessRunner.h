#pragma once

#include <QObject>
#include <QString>

/** 在独立线程中运行 PC MODTRAN 5 控制台程序；主界面通过信号接收日志与完成状态。
 *  进度条由 MainWindow 根据工作目录下 tape6/tape7 文件体积变化更新（MODTRAN 无标准百分比输出）。 */
class ModtranProcessRunner : public QObject {
    Q_OBJECT
public:
    explicit ModtranProcessRunner(QObject* parent = nullptr);

    void start(const QString& executablePath, const QString& workingDirectory);

signals:
    void logMessage(const QString& line);
    void finished(bool success, const QString& message);
};
