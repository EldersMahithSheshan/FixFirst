set -eu
search(){ python3 -I -B -S .agents/skills/ui-ux-pro-max/scripts/search.py "$@"; }
search "guided appliance quote comparison sticky mobile form" --design-system -p FixFirst >guided/system.txt
search "mobile form safety focus touch" -d ux >guided/ux.txt
search "cost comparison" -d chart >guided/chart.txt
search "editorial industrial" -d typography >guided/type.txt
