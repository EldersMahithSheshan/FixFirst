set -eu
search(){ python3 -I -B -S .agents/skills/ui-ux-pro-max/scripts/search.py "$@"; }
search "minimal progressive disclosure appliance decision mobile wizard" --design-system -p FixFirst >quiet/system.txt
search "mobile form safety focus touch" -d ux >quiet/ux.txt
search "cost comparison" -d chart >quiet/chart.txt
search "editorial industrial" -d typography >quiet/type.txt
