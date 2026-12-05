# Runs every Python solution in src/data/lc/*.md against small tests.
import re, glob, sys, os
D = os.path.join(os.path.dirname(__file__), "..", "..", "src", "data", "lc")
class ListNode:
    def __init__(self, val=0, next=None): self.val, self.next = val, next
class TreeNode:
    def __init__(self, val=0, left=None, right=None): self.val, self.left, self.right = val, left, right
class Node:
    def __init__(self, val=0, next=None, random=None, neighbors=None):
        self.val, self.next, self.random, self.neighbors = val, next, random, neighbors or []
def L(a):
    d = t = ListNode()
    for x in a: t.next = t = ListNode(x)
    return d.next
def A(h):
    r = []
    while h: r.append(h.val); h = h.next
    return r
def T(a):
    if not a: return None
    nodes = [TreeNode(v) if v is not None else None for v in a]
    kids = nodes[::-1]; root = kids.pop()
    for n in nodes:
        if n:
            if kids: n.left = kids.pop()
            if kids: n.right = kids.pop()
    return root
def TA(r):
    from collections import deque
    out, q = [], deque([r])
    while q:
        n = q.popleft()
        if n: out.append(n.val); q.append(n.left); q.append(n.right)
        else: out.append(None)
    while out and out[-1] is None: out.pop()
    return out
def find(r, v):
    while r and r.val != v: r = r.left if v < r.val else r.right
    return r
ns = dict(ListNode=ListNode, TreeNode=TreeNode, Node=Node)
slugs = []
for f in sorted(glob.glob(D + "/*.md")):
    for block in re.split(r"^## ", open(f).read(), flags=re.M)[1:]:
        slugs.append(block.split("\n")[0].strip())
        for code in re.findall(r"```python\n(.*?)```", block, re.S):
            exec(code, ns)
g = type("G", (), ns)
S = lambda x: sorted(map(sorted, x)) if x and isinstance(x[0], list) else sorted(x)
checks = [
 g.contains_duplicate([1,2,3,1]) is True and g.contains_duplicate([1,2,3]) is False,
 g.is_anagram("anagram","nagaram") and not g.is_anagram("rat","car"),
 g.two_sum([2,7,11,15],9)==[0,1] and g.two_sum([3,2,4],6)==[1,2],
 S(g.group_anagrams(["eat","tea","tan","ate","nat","bat"]))==S([["eat","tea","ate"],["tan","nat"],["bat"]]),
 sorted(g.top_k_frequent([1,1,1,2,2,3],2))==[1,2],
 g.decode(g.encode(["neet","co#de","","4#x"]))==["neet","co#de","","4#x"],
 g.product_except_self([1,2,3,4])==[24,12,8,6] and g.product_except_self([-1,1,0,-3,3])==[0,0,9,0,0],
 g.is_valid_sudoku([["5","3",".",".","7",".",".",".","."],["6",".",".","1","9","5",".",".","."],[".","9","8",".",".",".",".","6","."],["8",".",".",".","6",".",".",".","3"],["4",".",".","8",".","3",".",".","1"],["7",".",".",".","2",".",".",".","6"],[".","6",".",".",".",".","2","8","."],[".",".",".","4","1","9",".",".","5"],[".",".",".",".","8",".",".","7","9"]]) and not g.is_valid_sudoku([["8","3",".",".","7",".",".",".","."],["6",".",".","1","9","5",".",".","."],[".","9","8",".",".",".",".","6","."],["8",".",".",".","6",".",".",".","3"],["4",".",".","8",".","3",".",".","1"],["7",".",".",".","2",".",".",".","6"],[".","6",".",".",".",".","2","8","."],[".",".",".","4","1","9",".",".","5"],[".",".",".",".","8",".",".","7","9"]]),
 g.longest_consecutive([100,4,200,1,3,2])==4 and g.longest_consecutive([])==0,
 g.is_palindrome("A man, a plan, a canal: Panama") and not g.is_palindrome("race a car"),
 g.two_sum_sorted([2,7,11,15],9)==[1,2],
 S(g.three_sum([-1,0,1,2,-1,-4]))==S([[-1,-1,2],[-1,0,1]]) and g.three_sum([0,0,0,0])==[[0,0,0]],
 g.max_area([1,8,6,2,5,4,8,3,7])==49,
 g.trap([0,1,0,2,1,0,1,3,2,1,2,1])==6 and g.trap([4,2,0,3,2,5])==9,
 g.max_profit([7,1,5,3,6,4])==5 and g.max_profit([7,6,4,3,1])==0,
 g.length_of_longest_substring("abcabcbb")==3 and g.length_of_longest_substring("pwwkew")==3 and g.length_of_longest_substring("abba")==2,
 g.character_replacement("AABABBA",1)==4 and g.character_replacement("ABAB",2)==4,
 g.check_inclusion("ab","eidbaooo") and not g.check_inclusion("ab","eidboaoo"),
 g.min_window("ADOBECODEBANC","ABC")=="BANC" and g.min_window("a","aa")=="",
 g.max_sliding_window([1,3,-1,-3,5,3,6,7],3)==[3,3,5,5,6,7],
 g.is_valid("()[]{}") and not g.is_valid("(]") and not g.is_valid("([)]") and not g.is_valid("("),
 g.eval_rpn(["2","1","+","3","*"])==9 and g.eval_rpn(["10","6","9","3","+","-11","*","/","*","17","+","5","+"])==22 and g.eval_rpn(["4","-2","/"])==-2,
 sorted(g.generate_parenthesis(3))==sorted(["((()))","(()())","(())()","()(())","()()()"]),
 g.daily_temperatures([73,74,75,71,69,72,76,73])==[1,1,4,2,1,1,0,0],
 g.car_fleet(12,[10,8,0,5,3],[2,4,1,1,3])==3 and g.car_fleet(10,[3],[3])==1,
 g.largest_rectangle_area([2,1,5,6,2,3])==10 and g.largest_rectangle_area([2,4])==4,
 g.search([-1,0,3,5,9,12],9)==4 and g.search([-1,0,3,5,9,12],2)==-1,
 g.search_matrix([[1,3,5,7],[10,11,16,20],[23,30,34,60]],3) and not g.search_matrix([[1,3,5,7],[10,11,16,20],[23,30,34,60]],13),
 g.min_eating_speed([3,6,7,11],8)==4 and g.min_eating_speed([30,11,23,4,20],5)==30,
 g.find_min([4,5,6,7,0,1,2])==0 and g.find_min([3,4,5,1,2])==1 and g.find_min([11,13,15,17])==11,
 g.search_rotated([4,5,6,7,0,1,2],0)==4 and g.search_rotated([4,5,6,7,0,1,2],3)==-1 and g.search_rotated([1],0)==-1,
 g.find_median_sorted_arrays([1,3],[2])==2.0 and g.find_median_sorted_arrays([1,2],[3,4])==2.5 and g.find_median_sorted_arrays([],[1])==1.0,
 A(g.reverse_list(L([1,2,3,4,5])))==[5,4,3,2,1],
 A(g.merge_two_lists(L([1,2,4]),L([1,3,4])))==[1,1,2,3,4,4],
 not g.has_cycle(L([1,2,3])),
 g.add_two_numbers and A(g.add_two_numbers(L([2,4,3]),L([5,6,4])))==[7,0,8] and A(g.add_two_numbers(L([9,9]),L([1])))==[0,0,1],
 A(g.remove_nth_from_end(L([1,2,3,4,5]),2))==[1,2,3,5] and A(g.remove_nth_from_end(L([1]),1))==[],
 g.find_duplicate([1,3,4,2,2])==2 and g.find_duplicate([3,1,3,4,2])==3,
 A(g.merge_k_lists([L([1,4,5]),L([1,3,4]),L([2,6])]))==[1,1,2,3,4,4,5,6],
 A(g.reverse_k_group(L([1,2,3,4,5]),2))==[2,1,4,3,5] and A(g.reverse_k_group(L([1,2,3,4,5]),3))==[3,2,1,4,5],
 TA(g.invert_tree(T([4,2,7,1,3,6,9])))==[4,7,2,9,6,3,1],
 g.max_depth(T([3,9,20,None,None,15,7]))==3,
 g.diameter_of_binary_tree(T([1,2,3,4,5]))==3,
 g.is_balanced(T([3,9,20,None,None,15,7])) and not g.is_balanced(T([1,2,2,3,3,None,None,4,4])),
 g.is_same_tree(T([1,2,3]),T([1,2,3])) and not g.is_same_tree(T([1,2]),T([1,None,2])),
 g.is_subtree(T([3,4,5,1,2]),T([4,1,2])) and not g.is_subtree(T([3,4,5,1,2,None,None,None,None,0]),T([4,1,2])),
 g.level_order(T([3,9,20,None,None,15,7]))==[[3],[9,20],[15,7]],
 g.right_side_view(T([1,2,3,None,5,None,4]))==[1,3,4],
 g.good_nodes(T([3,1,4,3,None,1,5]))==4,
 g.is_valid_bst(T([2,1,3])) and not g.is_valid_bst(T([5,1,4,None,None,3,6])) and not g.is_valid_bst(T([5,4,6,None,None,3,7])),
 g.kth_smallest(T([3,1,4,None,2]),1)==1 and g.kth_smallest(T([5,3,6,2,4,None,None,1]),3)==3,
 TA(g.build_tree([3,9,20,15,7],[9,3,15,20,7]))==[3,9,20,None,None,15,7],
 g.max_path_sum(T([-10,9,20,None,None,15,7]))==42 and g.max_path_sum(T([-3]))==-3,
 TA(g.deserialize(g.serialize(T([1,2,3,None,None,4,5]))))==[1,2,3,None,None,4,5] and g.deserialize(g.serialize(None)) is None,
 sorted(g.find_words([["o","a","a","n"],["e","t","a","e"],["i","h","k","r"],["i","f","l","v"]],["oath","pea","eat","rain"]))==["eat","oath"],
 g.last_stone_weight([2,7,4,1,8,1])==1 and g.last_stone_weight([2,2])==0,
 sorted(g.k_closest([[3,3],[5,-1],[-2,4]],2))==[[-2,4],[3,3]],
 g.find_kth_largest([3,2,1,5,6,4],2)==5 and g.find_kth_largest([3,2,3,1,2,4,5,5,6],4)==4,
 g.least_interval(["A","A","A","B","B","B"],2)==8 and g.least_interval(["A","C","A","B","D","B"],1)==6,
 S(g.subsets([1,2,3]))==S([[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]),
 S(g.combination_sum([2,3,6,7],7))==S([[2,2,3],[7]]),
 S(g.combination_sum2([10,1,2,7,6,1,5],8))==S([[1,1,6],[1,2,5],[1,7],[2,6]]),
 len(g.permute([1,2,3]))==6 and len({tuple(p) for p in g.permute([1,2,3])})==6,
 S(g.subsets_with_dup([1,2,2]))==S([[],[1],[1,2],[1,2,2],[2],[2,2]]),
 g.exist([["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]],"ABCCED") and not g.exist([["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]],"ABCB"),
 S(g.partition("aab"))==S([["a","a","b"],["aa","b"]]),
 g.letter_combinations("23")==["ad","ae","af","bd","be","bf","cd","ce","cf"] and g.letter_combinations("")==[],
 len(g.solve_n_queens(4))==2 and len(g.solve_n_queens(8))==92,
 g.num_islands([["1","1","0","0"],["1","1","0","0"],["0","0","1","0"],["0","0","0","1"]])==3,
 g.max_area_of_island([[0,0,1,0],[1,1,1,0],[0,1,0,0],[0,0,0,1]])==5 and g.max_area_of_island([[0]])==0,
 g.oranges_rotting([[2,1,1],[1,1,0],[0,1,1]])==4 and g.oranges_rotting([[2,1,1],[0,1,1],[1,0,1]])==-1 and g.oranges_rotting([[0,2]])==0,
 sorted(g.pacific_atlantic([[1,2,2,3,5],[3,2,3,4,4],[2,4,5,3,1],[6,7,1,4,5],[5,1,1,2,4]]))==sorted([[0,4],[1,3],[1,4],[2,2],[3,0],[3,1],[4,0]]),
 g.can_finish(2,[[1,0]]) and not g.can_finish(2,[[1,0],[0,1]]),
 g.find_order(4,[[1,0],[2,0],[3,1],[3,2]]) in ([0,1,2,3],[0,2,1,3]) and g.find_order(2,[[0,1],[1,0]])==[],
 g.valid_tree(5,[[0,1],[0,2],[0,3],[1,4]]) and not g.valid_tree(5,[[0,1],[1,2],[2,3],[1,3],[1,4]]),
 g.count_components(5,[[0,1],[1,2],[3,4]])==2,
 g.find_redundant_connection([[1,2],[1,3],[2,3]])==[2,3] and g.find_redundant_connection([[1,2],[2,3],[3,4],[1,4],[1,5]])==[1,4],
 g.ladder_length("hit","cog",["hot","dot","dog","lot","log","cog"])==5 and g.ladder_length("hit","cog",["hot","dot","dog","lot","log"])==0,
 g.network_delay_time([[2,1,1],[2,3,1],[3,4,1]],4,2)==2 and g.network_delay_time([[1,2,1]],2,2)==-1,
 g.find_itinerary([["MUC","LHR"],["JFK","MUC"],["SFO","SJC"],["LHR","SFO"]])==["JFK","MUC","LHR","SFO","SJC"] and g.find_itinerary([["JFK","SFO"],["JFK","ATL"],["SFO","ATL"],["ATL","JFK"],["ATL","SFO"]])==["JFK","ATL","JFK","SFO","ATL","SFO"],
 g.min_cost_connect_points([[0,0],[2,2],[3,10],[5,2],[7,0]])==20,
 g.swim_in_water([[0,2],[1,3]])==3 and g.swim_in_water([[0,1,2,3,4],[24,23,22,21,5],[12,13,14,15,16],[11,17,18,19,20],[10,9,8,7,6]])==16,
 g.alien_order(["wrt","wrf","er","ett","rftt"])=="wertf" and g.alien_order(["z","x","z"])=="" and g.alien_order(["abc","ab"])=="",
 g.find_cheapest_price(4,[[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]],0,3,1)==700 and g.find_cheapest_price(3,[[0,1,100],[1,2,100],[0,2,500]],0,2,0)==500,
 g.climb_stairs(3)==3 and g.climb_stairs(5)==8,
 g.min_cost_climbing_stairs([10,15,20])==15 and g.min_cost_climbing_stairs([1,100,1,1,1,100,1,1,100,1])==6,
 g.rob([2,7,9,3,1])==12 and g.rob([1,2,3,1])==4,
 g.rob_circular([2,3,2])==3 and g.rob_circular([1,2,3,1])==4 and g.rob_circular([5])==5,
 g.longest_palindrome("babad") in ("bab","aba") and g.longest_palindrome("cbbd")=="bb",
 g.count_substrings("aaa")==6 and g.count_substrings("abc")==3,
 g.num_decodings("12")==2 and g.num_decodings("226")==3 and g.num_decodings("06")==0 and g.num_decodings("10")==1,
 g.coin_change([1,2,5],11)==3 and g.coin_change([2],3)==-1 and g.coin_change([1],0)==0,
 g.max_product([2,3,-2,4])==6 and g.max_product([-2,0,-1])==0 and g.max_product([-2,3,-4])==24,
 g.word_break("leetcode",["leet","code"]) and not g.word_break("catsandog",["cats","dog","sand","and","cat"]),
 g.length_of_lis([10,9,2,5,3,7,101,18])==4 and g.length_of_lis([7,7,7])==1,
 g.can_partition([1,5,11,5]) and not g.can_partition([1,2,3,5]),
 g.unique_paths(3,7)==28 and g.unique_paths(3,2)==3,
 g.longest_common_subsequence("abcde","ace")==3 and g.longest_common_subsequence("abc","def")==0,
 g.max_profit_cooldown([1,2,3,0,2])==3 and g.max_profit_cooldown([1])==0,
 g.change(5,[1,2,5])==4 and g.change(3,[2])==0,
 g.find_target_sum_ways([1,1,1,1,1],3)==5,
 g.is_interleave("aabcc","dbbca","aadbbcbcac") and not g.is_interleave("aabcc","dbbca","aadbbbaccc"),
 g.min_distance("horse","ros")==3 and g.min_distance("intention","execution")==5,
 g.longest_increasing_path([[9,9,4],[6,6,8],[2,1,1]])==4,
 g.num_distinct("rabbbit","rabbit")==3 and g.num_distinct("babgbag","bag")==5,
 g.max_coins([3,1,5,8])==167,
 g.is_match("aa","a*") and g.is_match("ab",".*") and not g.is_match("aa","a") and g.is_match("aab","c*a*b") and not g.is_match("mississippi","mis*is*p*."),
 g.max_sub_array([-2,1,-3,4,-1,2,1,-5,4])==6 and g.max_sub_array([-1])==-1,
 g.can_jump([2,3,1,1,4]) and not g.can_jump([3,2,1,0,4]),
 g.jump([2,3,1,1,4])==2 and g.jump([0])==0,
 g.can_complete_circuit([1,2,3,4,5],[3,4,5,1,2])==3 and g.can_complete_circuit([2,3,4],[3,4,3])==-1,
 g.is_n_straight_hand([1,2,3,6,2,3,4,7,8],3) and not g.is_n_straight_hand([1,2,3,4,5],4),
 g.merge_triplets([[2,5,3],[1,8,4],[1,7,5]],[2,7,5]) and not g.merge_triplets([[3,4,5],[4,5,6]],[3,2,5]),
 g.partition_labels("ababcbacadefegdehijhklij")==[9,7,8],
 g.check_valid_string("(*)") and g.check_valid_string("(*))") and not g.check_valid_string(")(") and not g.check_valid_string("(("),
 not g.can_attend_meetings([[0,30],[5,10],[15,20]]) and g.can_attend_meetings([[7,10],[2,4]]),
 g.insert([[1,3],[6,9]],[2,5])==[[1,5],[6,9]] and g.insert([[1,2],[3,5],[6,7],[8,10],[12,16]],[4,8])==[[1,2],[3,10],[12,16]] and g.insert([],[5,7])==[[5,7]],
 g.merge([[1,3],[2,6],[8,10],[15,18]])==[[1,6],[8,10],[15,18]] and g.merge([[1,4],[4,5]])==[[1,5]],
 g.erase_overlap_intervals([[1,2],[2,3],[3,4],[1,3]])==1 and g.erase_overlap_intervals([[1,2],[1,2],[1,2]])==2,
 g.min_meeting_rooms([[0,30],[5,10],[15,20]])==2 and g.min_meeting_rooms([[7,10],[2,4]])==1,
 g.min_interval([[1,4],[2,4],[3,6],[4,4]],[2,3,4,5])==[3,3,1,4] and g.min_interval([[2,3],[2,5],[1,8],[20,25]],[2,19,5,22])==[2,-1,4,6],
 g.is_happy(19) and not g.is_happy(2),
 g.plus_one([1,2,9])==[1,3,0] and g.plus_one([9,9])==[1,0,0],
 g.spiral_order([[1,2,3],[4,5,6],[7,8,9]])==[1,2,3,6,9,8,7,4,5] and g.spiral_order([[1,2,3,4],[5,6,7,8],[9,10,11,12]])==[1,2,3,4,8,12,11,10,9,5,6,7] and g.spiral_order([[1],[2],[3]])==[1,2,3],
 abs(g.my_pow(2.0,10)-1024)<1e-9 and abs(g.my_pow(2.0,-2)-0.25)<1e-9 and abs(g.my_pow(2.1,3)-9.261)<1e-9,
 g.multiply("123","456")=="56088" and g.multiply("0","52")=="0",
 g.single_number([4,1,2,1,2])==4,
 g.hamming_weight(11)==3 and g.hamming_weight(128)==1,
 g.count_bits(5)==[0,1,1,2,1,2],
 g.reverse_bits(43261596)==964176192,
 g.missing_number([3,0,1])==2 and g.missing_number([9,6,4,2,3,5,7,0,1])==8,
 g.get_sum(1,2)==3 and g.get_sum(-2,3)==1 and g.get_sum(-5,-7)==-12,
 g.reverse_integer(123)==321 and g.reverse_integer(-123)==-321 and g.reverse_integer(120)==21 and g.reverse_integer(1534236469)==0,
]
# in-place / stateful ones
h = L([1,2,3,4,5]); g.reorder_list(h); checks.append(A(h)==[1,5,2,4,3])
h = L([1,2,3,4]); g.reorder_list(h); checks.append(A(h)==[1,4,2,3])
c = L([3,2,0,-4]); c.next.next.next.next = c.next; checks.append(g.has_cycle(c))
a, b = Node(7), Node(13); a.next = b; b.random = a; cp = g.copy_random_list(a)
checks.append(cp is not a and cp.val==7 and cp.next.val==13 and cp.next.random is cp and cp.random is None)
m = g.MinStack(); m.push(-2); m.push(0); m.push(-3); r1 = m.get_min(); m.pop(); checks.append(r1==-3 and m.top()==0 and m.get_min()==-2)
tm = g.TimeMap(); tm.set("foo","bar",1); checks.append(tm.get("foo",1)=="bar" and tm.get("foo",3)=="bar" and tm.get("foo",0)=="")
tm.set("foo","bar2",4); checks.append(tm.get("foo",4)=="bar2" and tm.get("foo",5)=="bar2" and tm.get("x",1)=="")
lru = g.LRUCache(2); lru.put(1,1); lru.put(2,2); r = lru.get(1); lru.put(3,3); checks.append(r==1 and lru.get(2)==-1 and lru.get(3)==3)
root = T([6,2,8,0,4,7,9,None,None,3,5]); checks.append(g.lowest_common_ancestor(root, find(root,2), find(root,8)).val==6 and g.lowest_common_ancestor(root, find(root,2), find(root,4)).val==2)
t = g.Trie(); t.insert("apple"); checks.append(t.search("apple") and not t.search("app") and t.starts_with("app")); t.insert("app"); checks.append(t.search("app"))
w = g.WordDictionary(); [w.add_word(x) for x in ("bad","dad","mad")]; checks.append(not w.search("pad") and w.search("bad") and w.search(".ad") and w.search("b..") and not w.search("b."))
k = g.KthLargest(3,[4,5,8,2]); checks.append([k.add(3),k.add(5),k.add(10),k.add(9),k.add(4)]==[4,5,5,8,8])
tw = g.Twitter(); tw.post_tweet(1,5); f1 = tw.get_news_feed(1); tw.follow(1,2); tw.post_tweet(2,6); f2 = tw.get_news_feed(1); tw.unfollow(1,2); checks.append(f1==[5] and f2==[6,5] and tw.get_news_feed(1)==[5])
mf = g.MedianFinder(); mf.add_num(1); mf.add_num(2); r1 = mf.find_median(); mf.add_num(3); checks.append(r1==1.5 and mf.find_median()==2)
INF = 2147483647; rooms = [[INF,-1,0,INF],[INF,INF,INF,-1],[INF,-1,INF,-1],[0,-1,INF,INF]]; g.walls_and_gates(rooms); checks.append(rooms==[[3,-1,0,1],[2,2,1,-1],[1,-1,2,-1],[0,-1,3,4]])
bd = [["X","X","X","X"],["X","O","O","X"],["X","X","O","X"],["X","O","X","X"]]; g.solve(bd); checks.append(bd==[["X","X","X","X"],["X","X","X","X"],["X","X","X","X"],["X","O","X","X"]])
n1 = Node(1); n2 = Node(2); n1.neighbors=[n2]; n2.neighbors=[n1]; c1 = g.clone_graph(n1); checks.append(c1 is not n1 and c1.neighbors[0].val==2 and c1.neighbors[0].neighbors[0] is c1)
mt = [[1,2,3],[4,5,6],[7,8,9]]; g.rotate(mt); checks.append(mt==[[7,4,1],[8,5,2],[9,6,3]])
mz = [[0,1,2,0],[3,4,5,2],[1,3,1,5]]; g.set_zeroes(mz); checks.append(mz==[[0,0,0,0],[0,4,5,0],[0,3,1,0]])
ds = g.DetectSquares(); [ds.add(p) for p in ([3,10],[11,2],[3,2])]; r1 = ds.count([11,10]); r2 = ds.count([14,8]); ds.add([11,2]); checks.append(r1==1 and r2==0 and ds.count([11,10])==2)
bad = [i for i, ok in enumerate(checks) if not ok]
print("slugs:", len(slugs), "unique:", len(set(slugs)), "checks:", len(checks), "failed:", bad)
if bad or len(set(slugs)) != 150:
    sys.exit(1)
