Unicode true
!include "MUI2.nsh"
Name "Neil Tran: Vegas '96"
OutFile "Neil-Tran-Vegas96-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\Neil Tran"
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Neil Tran.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Play Neil Tran now"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
Section "Install"
  SetOutPath "$INSTDIR"
  File /r "out/Neil Tran-win32-x64/*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortCut "$DESKTOP\Neil Tran.lnk" "$INSTDIR\Neil Tran.exe" "" "$INSTDIR\neiltran.ico"
  CreateDirectory "$SMPROGRAMS\Neil Tran"
  CreateShortCut "$SMPROGRAMS\Neil Tran\Neil Tran.lnk" "$INSTDIR\Neil Tran.exe" "" "$INSTDIR\neiltran.ico"
  CreateShortCut "$SMPROGRAMS\Neil Tran\Uninstall Neil Tran.lnk" "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\NeilTran" "DisplayName" "Neil Tran: Vegas '96"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\NeilTran" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\NeilTran" "DisplayIcon" "$INSTDIR\neiltran.ico"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\NeilTran" "Publisher" "Mr. Morris"
SectionEnd
Section "Uninstall"
  Delete "$DESKTOP\Neil Tran.lnk"
  RMDir /r "$SMPROGRAMS\Neil Tran"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\NeilTran"
SectionEnd
