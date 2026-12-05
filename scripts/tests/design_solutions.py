# Runs the reference solutions of the code-design questions (src/data/design.js).
import json, os, subprocess, sys
root = os.path.join(os.path.dirname(__file__), "..", "..")
src = subprocess.run(["node", "-e", "import(\"./src/data/design.js\").then(m => console.log(JSON.stringify(m.codeDesigns.map(d => d.solution))))"], cwd=root, capture_output=True, text=True, check=True).stdout
exec("\n\n".join(json.loads(src)))
ok = []
b = TokenBucket(2, 1); ok.append([b.allow(0), b.allow(0), b.allow(0), b.allow(1), b.allow(1), b.allow(3.5), b.allow(3.5), b.allow(3.5)] == [True, True, False, True, False, True, True, False])
p = ParkingLot(["large", "small", "medium", "medium"]); ok.append(p.park("m1","motorcycle")==1 and p.park("c1","car")==2 and p.park("t1","truck")==0 and p.park("t2","truck") is None and p.free_spots("medium")==1)
p.leave("t1"); ok.append(p.free_spots("large")==1 and p.park("c2","car")==3 and p.park("c3","car")==0)
s = TTLStore(); s.set("a",1,0,ttl=5); s.set("b",2,0); ok.append(s.get("a",4)==1 and s.get("a",5) is None and s.count(5)==1 and "a" not in s.data)
ok.append(encode62(0)=="0" and encode62(61)=="Z" and encode62(62)=="10")
sh = Shortener(); c1 = sh.shorten("x.com"); ok.append(sh.shorten("x.com")==c1 and sh.resolve(c1)=="x.com" and sh.resolve("zz") is None and sh.shorten("y.com")!=c1)
eb = EventBus(); got=[]; a=eb.subscribe("t", got.append); eb.subscribe("t", lambda p: 1/0); c=eb.subscribe("t", lambda p: got.append(p*2))
ok.append(eb.publish("t",1)==3 and got==[1,2]); eb.unsubscribe(a); ok.append(eb.publish("t",5)==2 and got==[1,2,10] and eb.publish("none",1)==0)
sleeps=[]; calls=[0]
def flaky():
    calls[0]+=1
    if calls[0]<3: raise ValueError("x")
    return "ok"
ok.append(retry(flaky,5,0.5,sleeps.append)=="ok" and sleeps==[0.5,1.0])
sleeps.clear()
try: retry(lambda: 1/0,3,1,sleeps.append); ok.append(False)
except ZeroDivisionError: ok.append(sleeps==[1,2])
bk = Bank(); bk.open("a",100); bk.open("b"); ok.append(bk.transfer("a","b",30) and not bk.transfer("a","b",100) and not bk.transfer("a","x",1) and not bk.transfer("a","b",0) and bk.balance("a")==70 and bk.history("b")==[("in",30)])
lg = Logger(); ok.append([lg.should_print(1,"foo"),lg.should_print(2,"bar"),lg.should_print(3,"foo"),lg.should_print(11,"foo")]==[True,True,False,True])
vm = VendingMachine({"cola":7}); vm.insert(5); r1=vm.select("cola"); vm.insert(5); ok.append(r1 is None and vm.select("cola")==("cola",3) and vm.balance==0); vm.insert(4); ok.append(vm.cancel()==4 and vm.select("x") is None)
cb = CircuitBreaker(2, 10)
def bad(): raise IOError("x")
for t in (0,1):
    try: cb.call(bad,t)
    except IOError: pass
ok.append(cb.state=="open")
try: cb.call(lambda:1,5); ok.append(False)
except RuntimeError: ok.append(True)
try: cb.call(bad,12)
except IOError: pass
ok.append(cb.state=="open" and cb.opened_at==12)
ok.append(cb.call(lambda:"r",23)=="r" and cb.state=="closed" and cb.failures==0)
sc = Scheduler(); sc.add("a",2); sc.add("b",1); sc.add("c",1); sc.cancel("b"); ok.append(len(sc)==2 and sc.next()=="c" and sc.next()=="a" and sc.next() is None)
lib = Library(max_loans=2); lib.add_book("x",1); lib.add_book("y",2); lib.add_book("z",1)
ok.append(lib.borrow("m","x") and not lib.borrow("n","x") and not lib.borrow("m","x") and lib.borrow("m","y") and not lib.borrow("m","z") and lib.return_book("m","x") and not lib.return_book("m","x") and lib.available("x")==1)
print(len(ok), "checks, failed:", [i for i,v in enumerate(ok) if not v])
if not all(ok): sys.exit(1)
