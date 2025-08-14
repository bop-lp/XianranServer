@echo off&setlocal enabledelayedexpansion
color F

::-----设置服务端占用最大内存，单位是M或者G，1G=1024M，如果你想给服务器分配3G内存，那么你需要将MoneyX=号后面的内容改为：3072M或者3G，一般推荐设置为VPS最大内存-1.5G
SET MoneyX=18G
::-----设置服务端占用最小内存，单位是M或者G，1G=1024M，如果您的VPS最大内存大于10G，那么推荐设置为与最大内存一样的数值，小于10G则建议设置为1G
SET MoneyS=6G
::-----设置服务端核心名称，一般在服务端根目录以.jar为后戳的文件就是服务端核心
SET Core=Cat.jar
::-----设置服务端启动参数，如对JVM没有深刻了解请不要更改此参数
SET StartPa=-server -DenableDebugMethodProfiler=true -Dfml.queryResult=confirm -Xincgc -XX:+AggressiveOpts -XX:+UseCompressedOops -XX:+UseCMSCompactAtFullCollection -XX:+UseFastAccessorMethods -XX:ParallelGCThreads=4 -XX:+UseConcMarkSweepGC -XX:CMSFullGCsBeforeCompaction=2 -XX:CMSInitiatingOccupancyFraction=70 -XX:-DisableExplicitGC -XX:TargetSurvivorRatio=90


title 丨仙染宝可梦丨作者QQ:2134377916丨详情请咨询作者丨

ping -n 1 127.1>nul
echo - [ 设置服务端最小内存/最大内存：%MoneyS%/%MoneyX% ]
@echo. 
ping -n 1 127.1>nul
echo - [ 设置服务端核心：%Core% ]
@echo. 
ping -n 1 127.1>nul
echo - [ 设置服务端优化参数：%StartPa% ]
@echo. 
ping -n 1 127.1>nul
@echo. 
echo - 预备开服工作完毕,准备启动服务器,开服过程请耐心等待...

:head

java -Xms128M -Xmx%MoneyX% %StartPa% -jar %Core% nogui

echo ******************************************************
echo  3 秒后重新启动 
echo ******************************************************

ping -n 3 127.1>nul
goto head