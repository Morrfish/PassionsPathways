// written by tools/pack_assets.py: the optional pictures that exist in tex/, without ".webp"
FK.HAVE = FK.HAVE || {};
"tex/kart-detail tex/ground-detail".split(" ").forEach(function(n){ if(n) FK.HAVE[n] = true; });
