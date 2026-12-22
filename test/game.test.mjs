import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m=>m[1].includes('const App ='));
function setup(random=()=>0.5) {
  const math=Object.create(Math);math.random=random;
  const context=vm.createContext({Math:math,console:{warn(){}},document:{querySelectorAll:()=>[],getElementById:()=>({}),addEventListener(){}}});
  return vm.runInContext(script[1]+'\nApp',context);
}
test('difficulty and calendar navigation boundaries',()=>{
  const a=setup();a.buildCalendar=()=>{};a.navigateTo=()=>{};
  a.startGame('Easy');assert.equal(a.state.month,3);assert.equal(a.getMonthSequence().length,9);
  a.changeMonth(-1);assert.equal(a.state.month,3);
  a.startGame('Hard');assert.equal(a.state.month,8);assert.equal(a.getMonthSequence().length,4);
  a.changeMonth(1);a.changeMonth(1);assert.equal(a.getCurrentYear(),2026);assert.equal(a.state.month,0);
  a.changeMonth(1);a.changeMonth(1);assert.equal(a.state.month,4);
});
test('booking success, failure and full capacity',()=>{
  const a=setup(()=>0.5);let success=0,failure=0;a.showSuccessPopup=()=>success++;a.showFailurePopup=()=>failure++;
  a.state.difficulty='Easy';a.state.selectedTimeSlotData={level:'available'};a.confirmBooking();assert.equal(success,1);
  a.state.failureIncrease=.9;a.confirmBooking();assert.equal(failure,1);
  a.state.selectedTimeSlotData={level:'full'};a.confirmBooking();assert.equal(success+failure,2);
});
