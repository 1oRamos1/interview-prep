## valid-palindrome
בהינתן מחרוזת `s`, החזר `True` אם היא פלינדרום אחרי שמתעלמים מאותיות גדולות/קטנות ומכל תו שאינו אות או ספרה.

**דוגמה:** `"A man, a plan, a canal: Panama"` → `True` · `"race a car"` → `False`

@hint
שני מצביעים, אחד מכל קצה, שמדלגים על תווים לא רלוונטיים.

@solution
מתקדמים מהקצוות פנימה, מדלגים על תווים שאינם אותיות או ספרות, ומשווים באותיות קטנות.
```python
def is_palindrome(s):
    l, r = 0, len(s) - 1
    while l < r:
        if not s[l].isalnum():
            l += 1
        elif not s[r].isalnum():
            r -= 1
        else:
            if s[l].lower() != s[r].lower():
                return False
            l += 1; r -= 1
    return True
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## two-sum-ii-input-array-is-sorted
בהינתן מערך **ממוין** `numbers` ומספר `target`, החזר את האינדקסים (מבוססי 1) של שני מספרים שסכומם `target`. מותר להשתמש רק בזיכרון O(1).

**דוגמה:** `numbers = [2,7,11,15], target = 9` → `[1,2]`

@hint
המערך ממוין. אם הסכום גדול מדי, איזה מצביע כדאי להזיז?

@solution
מצביע בהתחלה ומצביע בסוף. אם הסכום קטן מדי מזיזים את השמאלי ימינה, ואם גדול מדי מזיזים את הימני שמאלה.
```python
def two_sum_sorted(numbers, target):
    l, r = 0, len(numbers) - 1
    while l < r:
        s = numbers[l] + numbers[r]
        if s == target:
            return [l + 1, r + 1]
        if s < target:
            l += 1
        else:
            r -= 1
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## 3sum
בהינתן מערך `nums`, החזר את כל השלשות **השונות** שסכומן 0. אסור שתופיע אותה שלשה פעמיים.

**דוגמה:** `[-1,0,1,2,-1,-4]` → `[[-1,-1,2],[-1,0,1]]`

@hint
מיין. קבע את האיבר הראשון, ואז הבעיה הופכת ל-Two Sum II על שאר המערך.

@solution
ממיינים. לכל i מריצים שני מצביעים על החלק שאחריו. מדלגים על ערכים חוזרים כדי לא לקבל שלשות כפולות.
```python
def three_sum(nums):
    nums.sort()
    res = []
    for i in range(len(nums)):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        l, r = i + 1, len(nums) - 1
        while l < r:
            s = nums[i] + nums[l] + nums[r]
            if s < 0:
                l += 1
            elif s > 0:
                r -= 1
            else:
                res.append([nums[i], nums[l], nums[r]])
                l += 1
                while l < r and nums[l] == nums[l - 1]:
                    l += 1
    return res
```
**סיבוכיות:** זמן O(n²), זיכרון O(1) מלבד המיון.

## container-with-most-water
בהינתן מערך `height`, כל ערך הוא גובה של קו אנכי. מצא שני קווים שיחד עם ציר ה-x יוצרים מיכל שמחזיק הכי הרבה מים, והחזר את הכמות.

**דוגמה:** `[1,8,6,2,5,4,8,3,7]` → `49`

@hint
מתחילים מהרוחב המקסימלי. איזה קו אין טעם לשמור כשמצמצמים את הרוחב?

@solution
שני מצביעים בקצוות. השטח הוא `min(h[l], h[r]) * (r - l)`. בכל צעד מזיזים את הקו הנמוך יותר, כי עם הקו הנמוך השטח רק יקטן.
```python
def max_area(height):
    l, r, best = 0, len(height) - 1, 0
    while l < r:
        best = max(best, min(height[l], height[r]) * (r - l))
        if height[l] < height[r]:
            l += 1
        else:
            r -= 1
    return best
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## trapping-rain-water
בהינתן מערך `height` שמתאר גבהים של עמודות ברוחב 1, חשב כמה מים נלכדים ביניהן אחרי גשם.

**דוגמה:** `[0,1,0,2,1,0,1,3,2,1,2,1]` → `6`

@hint
המים מעל עמודה i = `min(maxLeft, maxRight) - height[i]`.

@solution
שני מצביעים. מתקדמים מהצד שבו המקסימום נמוך יותר, כי בצד הזה המקסימום הזה קובע את גובה המים.
```python
def trap(height):
    l, r = 0, len(height) - 1
    left_max = right_max = water = 0
    while l < r:
        if height[l] < height[r]:
            left_max = max(left_max, height[l])
            water += left_max - height[l]
            l += 1
        else:
            right_max = max(right_max, height[r])
            water += right_max - height[r]
            r -= 1
    return water
```
**סיבוכיות:** זמן O(n), זיכרון O(1).
