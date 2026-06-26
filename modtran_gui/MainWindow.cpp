#include "MainWindow.h"

#include "ModtranProcessRunner.h"
#include "Tape5Generator.h"

#include <QCheckBox>
#include <QDir>
#include <QFile>
#include <QFileDialog>
#include <QFileInfo>
#include <QFileInfo>
#include <QFormLayout>
#include <QGroupBox>
#include <QHBoxLayout>
#include <QLabel>
#include <QLineEdit>
#include <QMessageBox>
#include <QPlainTextEdit>
#include <QProgressBar>
#include <QPushButton>
#include <QScrollArea>
#include <QSplitter>
#include <QDoubleSpinBox>
#include <QSpinBox>
#include <QVBoxLayout>
#include <QWidget>

MainWindow::MainWindow(QWidget* parent) : QMainWindow(parent) {
    setupUi();
    connect(&m_progressTimer, &QTimer::timeout, this, &MainWindow::tickFileProgress);
    m_progressTimer.setInterval(250);
    regenerateTape5Preview();
}

void MainWindow::setupUi() {
    setWindowTitle(QStringLiteral("MODTRAN 5 — Tape5 与大气计算"));
    resize(980, 720);

    auto* central = new QWidget(this);
    setCentralWidget(central);
    auto* mainLay = new QVBoxLayout(central);

    auto* pathBox = new QGroupBox(QStringLiteral("可执行文件与工作目录"), central);
    auto* pathForm = new QFormLayout(pathBox);
    m_exePath = new QLineEdit(pathBox);
    m_workDir = new QLineEdit(pathBox);
    m_workDir->setPlaceholderText(QStringLiteral("将写入 tape5 并作为 MODTRAN 当前工作目录"));
    auto* browseExe = new QPushButton(QStringLiteral("浏览…"), pathBox);
    auto* browseWd = new QPushButton(QStringLiteral("浏览…"), pathBox);
    auto* exeLay = new QHBoxLayout();
    exeLay->addWidget(m_exePath);
    exeLay->addWidget(browseExe);
    pathForm->addRow(QStringLiteral("MODTRAN 控制台程序"), exeLay);
    auto* wdLay = new QHBoxLayout();
    wdLay->addWidget(m_workDir);
    wdLay->addWidget(browseWd);
    pathForm->addRow(QStringLiteral("工作目录"), wdLay);
    connect(browseExe, &QPushButton::clicked, this, &MainWindow::browseExecutable);
    connect(browseWd, &QPushButton::clicked, this, &MainWindow::browseWorkDir);

    auto* paramScroll = new QScrollArea(central);
    paramScroll->setWidgetResizable(true);
    auto* paramInner = new QWidget();
    auto* paramLay = new QVBoxLayout(paramInner);

    auto* card1 = new QGroupBox(QStringLiteral("CARD 1 — 模式与大气模型"), paramInner);
    auto* f1 = new QFormLayout(card1);
    m_iemsct = new QSpinBox(card1);
    m_iemsct->setRange(-9, 9);
    m_iemsct->setValue(0);
    m_iemsct->setToolTip(QStringLiteral("0 透射；1/2 辐射；3 太阳等（见手册）"));
    m_imodel = new QSpinBox(card1);
    m_imodel->setRange(1, 8);
    m_imodel->setValue(2);
    m_m1 = new QSpinBox(card1);
    m_m1->setRange(0, 9);
    m_m1->setValue(2);
    m_m2 = new QSpinBox(card1);
    m_m2->setRange(0, 9);
    m_m2->setValue(2);
    m_m3 = new QSpinBox(card1);
    m_m3->setRange(0, 9);
    m_m3->setValue(1);
    m_m4 = new QSpinBox(card1);
    m_m4->setRange(0, 9);
    m_m5 = new QSpinBox(card1);
    m_m5->setRange(0, 9);
    m_m6 = new QSpinBox(card1);
    m_m6->setRange(0, 9);
    m_mdef = new QSpinBox(card1);
    m_mdef->setRange(0, 9);
    m_mvsaZ = new QSpinBox(card1);
    m_mvsaZ->setRange(0, 9);
    f1->addRow(QStringLiteral("IEMSCT"), m_iemsct);
    f1->addRow(QStringLiteral("大气模型 MODEL (1 热带 … 6 US76)"), m_imodel);
    f1->addRow(QStringLiteral("M1"), m_m1);
    f1->addRow(QStringLiteral("M2"), m_m2);
    f1->addRow(QStringLiteral("M3"), m_m3);
    f1->addRow(QStringLiteral("M4"), m_m4);
    f1->addRow(QStringLiteral("M5"), m_m5);
    f1->addRow(QStringLiteral("M6"), m_m6);
    f1->addRow(QStringLiteral("MDEF"), m_mdef);
    f1->addRow(QStringLiteral("MVSAZ"), m_mvsaZ);

    auto* card2 = new QGroupBox(QStringLiteral("CARD 2 — 气溶胶与能见度"), paramInner);
    auto* f2 = new QFormLayout(card2);
    m_ihaze = new QSpinBox(card2);
    m_ihaze->setRange(0, 9);
    m_ihaze->setValue(1);
    m_h1vis = new QSpinBox(card2);
    m_h1vis->setRange(0, 99);
    m_h1vis->setValue(23);
    m_iseasn = new QSpinBox(card2);
    m_iseasn->setRange(0, 9);
    m_ivulcn = new QSpinBox(card2);
    m_ivulcn->setRange(0, 9);
    m_igrad = new QSpinBox(card2);
    m_igrad->setRange(0, 9);
    m_visKm = new QDoubleSpinBox(card2);
    m_visKm->setRange(0.0, 999.0);
    m_visKm->setDecimals(3);
    m_visKm->setValue(23.0);
    f2->addRow(QStringLiteral("IHAZE"), m_ihaze);
    f2->addRow(QStringLiteral("H1VIS"), m_h1vis);
    f2->addRow(QStringLiteral("ISEASN"), m_iseasn);
    f2->addRow(QStringLiteral("IVULCN"), m_ivulcn);
    f2->addRow(QStringLiteral("IGRAD"), m_igrad);
    f2->addRow(QStringLiteral("能见度 VIS (km)"), m_visKm);

    auto* card3 = new QGroupBox(QStringLiteral("CARD 3 — 路径几何"), paramInner);
    auto* f3 = new QFormLayout(card3);
    m_itype = new QSpinBox(card3);
    m_itype->setRange(1, 9);
    m_itype->setValue(3);
    m_h1 = new QDoubleSpinBox(card3);
    m_h1->setRange(-1.0, 200.0);
    m_h1->setDecimals(3);
    m_h2 = new QDoubleSpinBox(card3);
    m_h2->setRange(-1.0, 200.0);
    m_h2->setDecimals(3);
    m_range = new QDoubleSpinBox(card3);
    m_range->setRange(0.0, 2000.0);
    m_range->setDecimals(3);
    m_range->setValue(1.0);
    m_beta = new QDoubleSpinBox(card3);
    m_beta->setRange(-180.0, 180.0);
    m_beta->setDecimals(3);
    m_ro = new QDoubleSpinBox(card3);
    m_ro->setRange(-999.0, 999.0);
    m_ro->setDecimals(3);
    m_len = new QDoubleSpinBox(card3);
    m_len->setRange(0.0, 9999.0);
    m_len->setDecimals(3);
    m_phi = new QDoubleSpinBox(card3);
    m_phi->setRange(-360.0, 360.0);
    m_phi->setDecimals(3);
    f3->addRow(QStringLiteral("ITYPE（路径类型）"), m_itype);
    f3->addRow(QStringLiteral("H1 (km)"), m_h1);
    f3->addRow(QStringLiteral("H2 (km)"), m_h2);
    f3->addRow(QStringLiteral("RANGE (km)"), m_range);
    f3->addRow(QStringLiteral("BETA"), m_beta);
    f3->addRow(QStringLiteral("RO"), m_ro);
    f3->addRow(QStringLiteral("LEN"), m_len);
    f3->addRow(QStringLiteral("PHI"), m_phi);

    auto* card5 = new QGroupBox(QStringLiteral("CARD 5 — 光谱（波数 cm⁻¹）"), paramInner);
    auto* f5 = new QFormLayout(card5);
    m_v1 = new QDoubleSpinBox(card5);
    m_v1->setRange(0.0, 50000.0);
    m_v1->setDecimals(3);
    m_v2 = new QDoubleSpinBox(card5);
    m_v2->setRange(0.0, 50000.0);
    m_v2->setDecimals(3);
    m_v2->setValue(2000.0);
    m_dv = new QDoubleSpinBox(card5);
    m_dv->setRange(0.0001, 1000.0);
    m_dv->setDecimals(4);
    m_dv->setValue(1.0);
    m_fwhm = new QDoubleSpinBox(card5);
    m_fwhm->setRange(0.0, 1000.0);
    m_fwhm->setDecimals(4);
    f5->addRow(QStringLiteral("V1"), m_v1);
    f5->addRow(QStringLiteral("V2"), m_v2);
    f5->addRow(QStringLiteral("DV"), m_dv);
    f5->addRow(QStringLiteral("FWHM"), m_fwhm);

    paramLay->addWidget(card1);
    paramLay->addWidget(card2);
    paramLay->addWidget(card3);
    paramLay->addWidget(card5);
    paramScroll->setWidget(paramInner);

    m_customTape5 = new QCheckBox(QStringLiteral("使用下方文本作为 tape5（跳过表单生成）"), central);
    m_tape5Edit = new QPlainTextEdit(central);
    m_tape5Edit->setMinimumHeight(180);
    auto* genBtn = new QPushButton(QStringLiteral("根据表单重新生成 tape5 预览"), central);
    connect(genBtn, &QPushButton::clicked, this, &MainWindow::regenerateTape5Preview);

    const auto hookSpin = [this](auto* w) {
        QObject::connect(w, QOverload<int>::of(&QSpinBox::valueChanged), this, [this](int) {
            if (!m_customTape5->isChecked()) {
                regenerateTape5Preview();
            }
        });
    };
    const auto hookDbl = [this](auto* w) {
        QObject::connect(w, QOverload<double>::of(&QDoubleSpinBox::valueChanged), this, [this](double) {
            if (!m_customTape5->isChecked()) {
                regenerateTape5Preview();
            }
        });
    };
    hookSpin(m_iemsct);
    hookSpin(m_imodel);
    hookSpin(m_m1);
    hookSpin(m_m2);
    hookSpin(m_m3);
    hookSpin(m_m4);
    hookSpin(m_m5);
    hookSpin(m_m6);
    hookSpin(m_mdef);
    hookSpin(m_mvsaZ);
    hookSpin(m_ihaze);
    hookSpin(m_h1vis);
    hookSpin(m_iseasn);
    hookSpin(m_ivulcn);
    hookSpin(m_igrad);
    hookSpin(m_itype);
    hookDbl(m_h1);
    hookDbl(m_h2);
    hookDbl(m_range);
    hookDbl(m_beta);
    hookDbl(m_ro);
    hookDbl(m_len);
    hookDbl(m_phi);
    hookDbl(m_visKm);
    hookDbl(m_v1);
    hookDbl(m_v2);
    hookDbl(m_dv);
    hookDbl(m_fwhm);

    connect(m_customTape5, &QCheckBox::toggled, this, [this](bool on) {
        m_tape5Edit->setReadOnly(!on);
        if (!on) {
            regenerateTape5Preview();
        }
    });

    m_progress = new QProgressBar(central);
    m_progress->setRange(0, 100);
    m_progress->setValue(0);
    m_log = new QPlainTextEdit(central);
    m_log->setReadOnly(true);
    m_log->setMaximumBlockCount(5000);
    m_runBtn = new QPushButton(QStringLiteral("开始计算"), central);
    connect(m_runBtn, &QPushButton::clicked, this, &MainWindow::runModtran);

    auto* split = new QSplitter(Qt::Horizontal, central);
    split->addWidget(paramScroll);
    auto* right = new QWidget();
    auto* rightLay = new QVBoxLayout(right);
    rightLay->addWidget(new QLabel(QStringLiteral("tape5 内容")));
    rightLay->addWidget(m_customTape5);
    rightLay->addWidget(genBtn);
    rightLay->addWidget(m_tape5Edit);
    rightLay->addWidget(new QLabel(QStringLiteral("进度")));
    rightLay->addWidget(m_progress);
    rightLay->addWidget(new QLabel(QStringLiteral("日志")));
    rightLay->addWidget(m_log);
    rightLay->addWidget(m_runBtn);
    split->addWidget(right);
    split->setStretchFactor(0, 1);
    split->setStretchFactor(1, 1);

    mainLay->addWidget(pathBox);
    mainLay->addWidget(split, 1);

    m_tape5Edit->setReadOnly(true);
}

Tape5Params MainWindow::collectParams() const {
    Tape5Params p;
    p.iemsct = m_iemsct->value();
    p.imodel = m_imodel->value();
    p.m1 = m_m1->value();
    p.m2 = m_m2->value();
    p.m3 = m_m3->value();
    p.m4 = m_m4->value();
    p.m5 = m_m5->value();
    p.m6 = m_m6->value();
    p.mdef = m_mdef->value();
    p.mvsaZ = m_mvsaZ->value();
    p.ihaze = m_ihaze->value();
    p.h1vis = m_h1vis->value();
    p.iseasn = m_iseasn->value();
    p.ivulcn = m_ivulcn->value();
    p.igrad = m_igrad->value();
    p.visKm = m_visKm->value();
    p.itype = m_itype->value();
    p.h1 = m_h1->value();
    p.h2 = m_h2->value();
    p.range = m_range->value();
    p.beta = m_beta->value();
    p.ro = m_ro->value();
    p.len = m_len->value();
    p.phi = m_phi->value();
    p.v1 = m_v1->value();
    p.v2 = m_v2->value();
    p.dv = m_dv->value();
    p.fwhm = m_fwhm->value();
    return p;
}

void MainWindow::syncParamsFromUi() {
    // 默认值已在控件构造中设置；首次打开时已 regenerate
}

void MainWindow::regenerateTape5Preview() {
    m_tape5Edit->setPlainText(Tape5Generator::generate(collectParams()));
}

void MainWindow::browseExecutable() {
    const QString path = QFileDialog::getOpenFileName(
        this,
        QStringLiteral("选择 MODTRAN 5 控制台可执行文件"),
        m_exePath->text().isEmpty() ? QDir::homePath() : m_exePath->text(),
        QStringLiteral("可执行文件 (*.exe);;所有文件 (*)"));
    if (!path.isEmpty()) {
        m_exePath->setText(path);
    }
}

void MainWindow::browseWorkDir() {
    const QString path = QFileDialog::getExistingDirectory(
        this,
        QStringLiteral("选择工作目录"),
        m_workDir->text().isEmpty() ? QDir::homePath() : m_workDir->text());
    if (!path.isEmpty()) {
        m_workDir->setText(path);
    }
}

void MainWindow::runModtran() {
    if (m_jobRunning) {
        return;
    }
    const QString exe = m_exePath->text().trimmed();
    const QString wd = m_workDir->text().trimmed();
    if (exe.isEmpty() || wd.isEmpty()) {
        QMessageBox::warning(this, QStringLiteral("提示"), QStringLiteral("请填写 MODTRAN 可执行文件路径与工作目录。"));
        return;
    }

    QString tape5Text;
    if (m_customTape5->isChecked()) {
        tape5Text = m_tape5Edit->toPlainText();
    } else {
        syncParamsFromUi();
        tape5Text = Tape5Generator::generate(collectParams());
    }
    if (tape5Text.trimmed().isEmpty()) {
        QMessageBox::warning(this, QStringLiteral("提示"), QStringLiteral("tape5 内容为空。"));
        return;
    }

    QFile f(QDir(wd).filePath(QStringLiteral("tape5")));
    if (!f.open(QIODevice::WriteOnly | QIODevice::Truncate | QIODevice::Text)) {
        QMessageBox::critical(this, QStringLiteral("错误"), QStringLiteral("无法写入 tape5：%1").arg(f.errorString()));
        return;
    }
    f.write(tape5Text.toUtf8());
    f.close();

    m_jobRunning = true;
    m_activeWorkDir = wd;
    m_runBtn->setEnabled(false);
    m_progress->setValue(0);

    auto* runner = new ModtranProcessRunner(this);
    connect(runner, &ModtranProcessRunner::logMessage, this, [this](const QString& line) {
        m_log->appendPlainText(line);
    });
    connect(runner, &ModtranProcessRunner::finished, this, &MainWindow::onRunFinished);
    connect(runner, &ModtranProcessRunner::finished, runner, &QObject::deleteLater);

    m_progressTimer.start();
    runner->start(exe, wd);
}

void MainWindow::tickFileProgress() {
    if (!m_jobRunning) {
        return;
    }
    const QString tape6 = QDir(m_activeWorkDir).filePath(QStringLiteral("tape6"));
    const QString tape7 = QDir(m_activeWorkDir).filePath(QStringLiteral("tape7"));
    qint64 sz = 0;
    if (QFileInfo::exists(tape6)) {
        sz += QFileInfo(tape6).size();
    }
    if (QFileInfo::exists(tape7)) {
        sz += QFileInfo(tape7).size();
    }
    int pct = m_progress->value();
    if (sz > 0) {
        pct = qMin(95, 8 + static_cast<int>(qMin(qint64(87), sz / 512)));
    } else {
        pct = qMin(25, pct + 2);
    }
    m_progress->setValue(pct);
}

void MainWindow::onRunFinished(bool success, const QString& message) {
    m_jobRunning = false;
    m_progressTimer.stop();
    m_progress->setValue(100);
    m_runBtn->setEnabled(true);
    m_log->appendPlainText(message);
    if (success) {
        QMessageBox::information(this, QStringLiteral("完成"), message);
    } else {
        QMessageBox::warning(this, QStringLiteral("失败"), message);
    }
}