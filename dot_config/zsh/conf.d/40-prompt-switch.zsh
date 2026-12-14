# Switch between the default prompt (powerlevel10k) and a starship trial.
# Both files below are machine-local and untracked; removing them is the revert.
use-starship() {
  (( $+commands[starship] )) || { print -u2 "starship is not installed"; return 1 }
  grep -v powerlevel10k $ZDOTDIR/.zsh_plugins.txt > $ZDOTDIR/.zsh_plugins_starship.txt
  touch $ZDOTDIR/.use-starship && exec zsh
}
use-p10k() {
  rm -f $ZDOTDIR/.use-starship $ZDOTDIR/.zsh_plugins_starship.txt $ZDOTDIR/.zsh_plugins_starship.zsh
  exec zsh
}
