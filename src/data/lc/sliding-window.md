## best-time-to-buy-and-sell-stock
`prices[i]` הוא מחיר מניה ביום i. קנה ביום אחד ומכור ביום מאוחר יותר. החזר את הרווח המקסימלי, או 0 אם אי אפשר להרוויח.

**דוגמה:** `[7,1,5,3,6,4]` → `5`, קונים ב-1 ומוכרים ב-6.

@hint
לכל יום: מה המחיר הכי נמוך שהיה לפניו?

@solution
שומרים את המינימום שראינו עד עכשיו, ובכל יום בודקים את הרווח אם מוכרים היום.
```python
def max_profit(prices):
    lowest, best = float("inf"), 0
    for p in prices:
        lowest = min(lowest, p)
        best = max(best, p - lowest)
    return best
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## longest-substring-without-repeating-characters
בהינתן מחרוזת `s`, החזר את האורך של תת-המחרוזת (רציפה) הארוכה ביותר שאין בה תו שחוזר.

**דוגמה:** `"abcabcbb"` → `3` (`"abc"`) · `"pwwkew"` → `3` (`"wke"`)

@hint
חלון [l, r]. כשנכנס תו שכבר נמצא בחלון, צריך להזיז את l.

@solution
שומרים את המיקום האחרון של כל תו. כשתו חוזר בתוך החלון, מקפיצים את l אל אחרי המופע הקודם שלו.
```python
def length_of_longest_substring(s):
    last = {}
    l = best = 0
    for r, ch in enumerate(s):
        if ch in last and last[ch] >= l:
            l = last[ch] + 1
        last[ch] = r
        best = max(best, r - l + 1)
    return best
```
**סיבוכיות:** זמן O(n), זיכרון O(k), כאשר k הוא מספר התווים השונים.

## longest-repeating-character-replacement
בהינתן מחרוזת `s` של אותיות גדולות ומספר `k`, מותר להחליף עד `k` תווים. החזר את האורך המקסימלי של תת-מחרוזת שכל התווים בה זהים אחרי ההחלפות.

**דוגמה:** `s = "AABABBA", k = 1` → `4`

@hint
חלון תקין אם `אורך החלון − מספר המופעים של התו השכיח בו ≤ k`.

@solution
חלון זז. מעדכנים את מספר המופעים של התו השכיח, ואם החלון לא תקין מזיזים את l. אין צורך להקטין את המקסימום כשמזיזים, כי חלון גדול יותר יימצא רק עם מקסימום גדול יותר.
```python
def character_replacement(s, k):
    count = {}
    l = max_freq = best = 0
    for r, ch in enumerate(s):
        count[ch] = count.get(ch, 0) + 1
        max_freq = max(max_freq, count[ch])
        while (r - l + 1) - max_freq > k:
            count[s[l]] -= 1
            l += 1
        best = max(best, r - l + 1)
    return best
```
**סיבוכיות:** זמן O(n), זיכרון O(26).

## permutation-in-string
בהינתן שתי מחרוזות `s1` ו-`s2`, החזר `True` אם `s2` מכילה תת-מחרוזת רציפה שהיא פרמוטציה של `s1`.

**דוגמה:** `s1 = "ab", s2 = "eidbaooo"` → `True` (`"ba"`)

@hint
חלון באורך קבוע `len(s1)`. השווה ספירות תווים.

@solution
מזיזים חלון באורך `len(s1)` לאורך `s2` ומעדכנים את הספירה: תו אחד נכנס ותו אחד יוצא. אם הספירות שוות, מצאנו.
```python
from collections import Counter

def check_inclusion(s1, s2):
    n = len(s1)
    need, window = Counter(s1), Counter(s2[:n])
    if need == window:
        return True
    for i in range(n, len(s2)):
        window[s2[i]] += 1
        window[s2[i - n]] -= 1
        if window[s2[i - n]] == 0:
            del window[s2[i - n]]
        if window == need:
            return True
    return False
```
**סיבוכיות:** זמן O(n·26), זיכרון O(26).

## minimum-window-substring
בהינתן מחרוזות `s` ו-`t`, החזר את תת-המחרוזת הקצרה ביותר ב-`s` שמכילה את כל התווים של `t`, כולל חזרות. אם אין כזו, החזר `""`.

**דוגמה:** `s = "ADOBECODEBANC", t = "ABC"` → `"BANC"`

@hint
מרחיבים את r עד שהחלון מכיל הכל, ואז מצמצמים את l כמה שאפשר.

@solution
סופרים כמה תווים עוד "חסרים". מרחיבים עד שאין חסרים, מצמצמים משמאל כל עוד החלון תקין, ושומרים את החלון הקצר ביותר.
```python
from collections import Counter

def min_window(s, t):
    need = Counter(t)
    missing = len(t)
    l = 0
    best = (float("inf"), 0, 0)
    for r, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        while missing == 0:
            if r - l + 1 < best[0]:
                best = (r - l + 1, l, r + 1)
            need[s[l]] += 1
            if need[s[l]] > 0:
                missing += 1
            l += 1
    return s[best[1]:best[2]] if best[0] != float("inf") else ""
```
**סיבוכיות:** זמן O(n + m), זיכרון O(k).

## sliding-window-maximum
בהינתן מערך `nums` וחלון בגודל `k` שזז משמאל לימין, החזר את המקסימום של כל חלון.

**דוגמה:** `nums = [1,3,-1,-3,5,3,6,7], k = 3` → `[3,3,5,5,6,7]`

@hint
Deque של אינדקסים שהערכים שלהם יורדים. האיבר הראשון ב-deque הוא תמיד המקסימום.

@solution
Monotonic deque: לפני הכנסת איבר מוציאים מהסוף את כל הקטנים ממנו. מהראש מוציאים אינדקסים שיצאו מהחלון.
```python
from collections import deque

def max_sliding_window(nums, k):
    dq, res = deque(), []
    for i, x in enumerate(nums):
        while dq and nums[dq[-1]] < x:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            res.append(nums[dq[0]])
    return res
```
**סיבוכיות:** זמן O(n), זיכרון O(k).
