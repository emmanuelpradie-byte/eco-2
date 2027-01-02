; L'appli s'est appelée « Économat Pro » puis « eco-byte » : l'ancienne est retirée (les données sont ailleurs et restent en place).
!macro NSIS_HOOK_PREINSTALL
  IfFileExists "$LOCALAPPDATA\Économat Pro\uninstall.exe" 0 eco_fin1
    ExecWait '"$LOCALAPPDATA\Économat Pro\uninstall.exe" /S _?=$LOCALAPPDATA\Économat Pro'
    Delete "$LOCALAPPDATA\Économat Pro\uninstall.exe"
    RMDir "$LOCALAPPDATA\Économat Pro"
  eco_fin1:
  IfFileExists "$LOCALAPPDATA\eco-byte\uninstall.exe" 0 eco_fin2
    ExecWait '"$LOCALAPPDATA\eco-byte\uninstall.exe" /S _?=$LOCALAPPDATA\eco-byte'
    Delete "$LOCALAPPDATA\eco-byte\uninstall.exe"
    RMDir "$LOCALAPPDATA\eco-byte"
  eco_fin2:
  IfFileExists "$LOCALAPPDATA\eblyte\uninstall.exe" 0 eco_fin3
    ExecWait '"$LOCALAPPDATA\eblyte\uninstall.exe" /S _?=$LOCALAPPDATA\eblyte'
    Delete "$LOCALAPPDATA\eblyte\uninstall.exe"
    RMDir "$LOCALAPPDATA\eblyte"
  eco_fin3:
!macroend
