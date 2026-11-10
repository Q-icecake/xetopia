/** User-approved prototype additions; not the team's final curriculum. */
const options=values=>values.map(v=>({id:String(v),label:String(v)}));
export const TERRACE_QUESTIONS=Object.freeze({
 island:{puzzleId:'island-balance-proposed-001',location:'무인도 · 첫 번째 상자',title:'유적의 저울',question:'같은 기호는 같은 값이야. ◆ + ◆ = 6, ◆ + ● = 7일 때 ●는?',options:options([2,3,4,5]),answer:'4',hint:'먼저 ◆ 한 개의 값을 구해 봐.',explanation:'◆는 3이니까, ●는 7 − 3 = 4!',status:'provisional',source:'2026-11-09 사용자 승인 이미지 개편 계획'},
 ice:{puzzleId:'ice-temperature-proposed-001',location:'아이스 · 첫 번째 상자',title:'온도 장치',question:'−8℃에서 온도가 3℃씩 네 번 올라갔어. 지금은 몇 ℃일까?',options:[-5,1,4,12].map(v=>({id:String(v),label:String(v)+'℃'})),answer:'4',hint:'3℃씩 네 번이면 모두 몇 ℃ 올라갈까?',explanation:'−8 + 3 × 4 = 4℃!',status:'provisional',source:'2026-11-09 사용자 승인 이미지 개편 계획'}
});
