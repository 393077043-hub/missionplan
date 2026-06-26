#pragma once

#include "Tape5Generator.h"

#include <QMainWindow>
#include <QTimer>

class QCheckBox;
class QDoubleSpinBox;
class QLineEdit;
class QPlainTextEdit;
class QProgressBar;
class QPushButton;
class QSpinBox;

class MainWindow : public QMainWindow {
    Q_OBJECT
public:
    explicit MainWindow(QWidget* parent = nullptr);

private slots:
    void browseExecutable();
    void browseWorkDir();
    void regenerateTape5Preview();
    void runModtran();
    void onRunFinished(bool success, const QString& message);
    void tickFileProgress();

private:
    void setupUi();
    void syncParamsFromUi();
    Tape5Params collectParams() const;

    QLineEdit* m_exePath = nullptr;
    QLineEdit* m_workDir = nullptr;
    QCheckBox* m_customTape5 = nullptr;
    QPlainTextEdit* m_tape5Edit = nullptr;
    QProgressBar* m_progress = nullptr;
    QPlainTextEdit* m_log = nullptr;
    QPushButton* m_runBtn = nullptr;

    QSpinBox* m_iemsct = nullptr;
    QSpinBox* m_imodel = nullptr;
    QSpinBox* m_m1 = nullptr;
    QSpinBox* m_m2 = nullptr;
    QSpinBox* m_m3 = nullptr;
    QSpinBox* m_m4 = nullptr;
    QSpinBox* m_m5 = nullptr;
    QSpinBox* m_m6 = nullptr;
    QSpinBox* m_mdef = nullptr;
    QSpinBox* m_mvsaZ = nullptr;
    QSpinBox* m_ihaze = nullptr;
    QSpinBox* m_h1vis = nullptr;
    QSpinBox* m_iseasn = nullptr;
    QSpinBox* m_ivulcn = nullptr;
    QSpinBox* m_igrad = nullptr;
    QSpinBox* m_itype = nullptr;
    QDoubleSpinBox* m_h1 = nullptr;
    QDoubleSpinBox* m_h2 = nullptr;
    QDoubleSpinBox* m_range = nullptr;
    QDoubleSpinBox* m_beta = nullptr;
    QDoubleSpinBox* m_ro = nullptr;
    QDoubleSpinBox* m_len = nullptr;
    QDoubleSpinBox* m_phi = nullptr;
    QDoubleSpinBox* m_visKm = nullptr;
    QDoubleSpinBox* m_v1 = nullptr;
    QDoubleSpinBox* m_v2 = nullptr;
    QDoubleSpinBox* m_dv = nullptr;
    QDoubleSpinBox* m_fwhm = nullptr;

    QTimer m_progressTimer;
    bool m_jobRunning = false;
    QString m_activeWorkDir;
};
