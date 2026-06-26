cmake_minimum_required(VERSION 3.16)
project(ModtranQtGui LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_AUTOMOC ON)
set(CMAKE_AUTORCC ON)
set(CMAKE_AUTOUIC ON)

find_package(Qt6 REQUIRED COMPONENTS Core Widgets)

qt_add_executable(ModtranQtGui
    main.cpp
    MainWindow.cpp
    MainWindow.h
    Tape5Generator.cpp
    Tape5Generator.h
    ModtranProcessRunner.cpp
    ModtranProcessRunner.h
)

target_link_libraries(ModtranQtGui PRIVATE Qt6::Core Qt6::Widgets)

if(WIN32)
    set_target_properties(ModtranQtGui PROPERTIES WIN32_EXECUTABLE FALSE)
endif()
