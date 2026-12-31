; L'appli s'appelait « Économat Pro » : l'ancienne est retirée (les données sont ailleurs et restent en place).
!macro NSIS_HOOK_PREINSTALL
  IfFileExists "$LOCALAPPDATA\Économat Pro\uninstall.exe" 0 eco_fin
    ExecWait '"$LOCALAPPDATA\Économat Pro\uninstall.exe" /S _?=$LOCALAPPDATA\Économat Pro'
    Delete "$LOCALAPPDATA\Économat Pro\uninstall.exe"
    RMDir "$LOCALAPPDATA\Économat Pro"
  eco_fin:
!macroend
