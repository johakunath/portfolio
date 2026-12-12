# Pull single frames from a clip to look at them:
# bash frames.sh out/beton.mp4 0.5 4 7.9  -> out/beton-f0.5.png ...
# frames.sh <mp4> <times...> -> out/<name>-f<t>.png
f=$1; shift; n=$(basename $f .mp4)
for t in "$@"; do ffmpeg -y -loglevel error -ss $t -i $f -frames:v 1 out/$n-f$t.png; echo out/$n-f$t.png; done
