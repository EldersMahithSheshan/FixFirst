set -eu
search(){ python3 -I -B -S .agents/skills/ui-ux-pro-max/scripts/search.py "$@"; }
search "mobile appliance repair replacement household decision cost comparison" --design-system -p FixFirst >evidence/system.txt
search "mobile form safety focus touch" -d ux >evidence/ux.txt
search "cost comparison" -d chart >evidence/chart.txt
search "editorial industrial" -d typography >evidence/type.txt
