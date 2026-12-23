Once the visits are sorted, the busiest stretch is a run of neighbours. Move `end` along one visit at a time and let `start` catch up whenever the two are `minutes` or more apart. The number of visits between them is the count for that stretch.

You never have to check a stretch that starts between two visits. Sliding it forward to the next visit loses nothing.

Two details decide whether it's right. `sort` needs `(a, b) => a - b`, because by default it compares text. And `>=` in the inner loop is what keeps the far edge out.
