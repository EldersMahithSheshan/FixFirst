set -eu
search(){ python3 -I -B -S .agents/skills/ui-ux-pro-max/scripts/search.py "$@"; }
search "workshop job ticket mobile appliance repair costs paper form" --design-system -p FixFirst >qa/system.txt
search "mobile form safety focus touch" -d ux >qa/ux.txt
search "cost comparison" -d chart >qa/chart.txt
search "editorial industrial" -d typography >qa/type.txt
