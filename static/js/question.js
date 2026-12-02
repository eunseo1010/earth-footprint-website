const questions = [
  {id:"Q1",title:"어떤 이동수단을 가장 많이 이용하나요?",choices:[['walk','도보'],['bike','자전거'],['bus','대중교통'],['car','자동차']]},
  {id:"Q2",title:"오늘 식사는 몇 끼를 했나요?",choices:[['none','없음'],['one','한 끼'],['two','두 끼'],['three','세 끼']]},
  {id:"Q3",title:"카페에서 텀블러를 사용했나요?",choices:[['tumbler','텀블러 사용'],['disposable','일회용 컵 사용']]},
  {id:"Q4",title:"오늘 옷이나 물건을 몇 개 구매했나요?",choices:[['zero','구매하지 않음'],['one','1개'],['two','2개'],['many','3개 이상']]},
  {id:"Q5",title:"오늘 디지털 기기를 얼마나 사용했나요?",choices:[['under_one_hour','1시간 미만'],['one_to_three','1~3시간'],['over_three','3시간 이상']]},
  {id:"Q6",title:"오늘 난방은 어느 정도 사용했나요?",choices:[['none','사용하지 않음'],['little','약간 사용'],['moderate','보통'],['much','많이 사용']]},
  {id:"Q7",title:"쇼핑할 때 어떤 방식으로 가방을 준비하나요?",choices:[['reusable_bag','재사용 가방'],['plastic_bag','비닐봉투'],['paper_bag','종이봉투'],['no_purchase','구매하지 않음']]}
];

let index = 0;
let answers = JSON.parse(sessionStorage.getItem('earthAnswers') || '{}');

const title = document.getElementById('question-title');
const number = document.getElementById('question-number');
const progress = document.getElementById('progress');
const choices = document.getElementById('choices');
const bar = document.getElementById('bar');
const status = document.getElementById('status');
const prev = document.getElementById('prev');
const next = document.getElementById('next');

function render(){
  const q = questions[index];
  title.textContent = q.title;
  number.textContent = `Question ${String(index+1).padStart(2,'0')}`;
  progress.textContent = `${String(index+1).padStart(2,'0')} / 07`;
  bar.style.width = `${((index+1)/questions.length)*100}%`;
  choices.innerHTML = '';
  q.choices.forEach(([value,label]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    if(answers[q.id] === value) button.classList.add('selected');
    button.addEventListener('click', () => {
      answers[q.id] = value;
      sessionStorage.setItem('earthAnswers', JSON.stringify(answers));
      render();
      status.textContent = '답변이 저장되었습니다.';
    });
    choices.appendChild(button);
  });
  prev.disabled = index === 0;
  next.textContent = index === questions.length-1 ? '결과 보기 →' : '다음 질문 →';
}

prev.addEventListener('click', () => { if(index>0){index--;render();} });
next.addEventListener('click', async () => {
  const q = questions[index];
  if(!answers[q.id]) { status.textContent = '답변을 선택해주세요.'; return; }
  if(index < questions.length-1){ index++; render(); return; }
  next.disabled = true;
  status.textContent = '결과를 계산하고 있습니다.';
  const response = await fetch('/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({answers})});
  const data = await response.json();
  if(data.ok) window.location.href = data.redirect;
  else { status.textContent = data.error || '결과를 계산할 수 없습니다.'; next.disabled=false; }
});

render();
