$gitCmd = "C:\Users\Admin\git\cmd\git.exe"
if (!(Test-Path $gitCmd)) {
    $gitCmd = "C:\Program Files\Git\cmd\git.exe"
}
$env:PATH = "C:\Users\Admin\git\cmd;C:\Users\Admin\git\bin;C:\Program Files\Git\cmd;" + $env:PATH
& $gitCmd $args
