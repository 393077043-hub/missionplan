#include "MainWindow.h"

#include <QApplication>

int main(int argc, char* argv[]) {
    QApplication app(argc, argv);
    QApplication::setApplicationName(QStringLiteral("ModtranQtGui"));
    QApplication::setOrganizationName(QStringLiteral("Local"));

    MainWindow w;
    w.show();
    return app.exec();
}
