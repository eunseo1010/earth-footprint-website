
const questions = [
  {
    id: "Q1",
    title: "오늘 하루, 주로 이용한 교통수단은 무엇인가요?",
    choices: [
      ['walk', '주로 도보를 이용했다.'],
      ['bike_scooter', '주로 자전거 혹은 킥보드를 이용했다.'],
      ['bus', '주로 버스를 이용했다.'],
      ['car', '주로 자동차를 이용했다.'],
    ]
  },
  {
    id: "Q2",
    title: "오늘 하루, 배달 음식을 몇 번 주문했나요?",
    choices: [
      ['none', '주문하지 않았다.'],
      ['one', '1번 주문했다.'],
      ['two', '2번 주문했다.'],
      ['three', '3번 이상 주문했다.']
    ]
  },
  {
    id: "Q3",
    title: "오늘 하루, 카페에서 음료를 마셨나요?",
    choices: [
      ['none', '마시지 않았다.'],
      ['dine_in', '매장에서 마셨다.'],
      ['tumbler', '개인 텀블러를 사용하여 마셨다.'],
      ['disposable_cup', '일회용 컵을 사용하여 마셨다.']
    ]
  },
  {
    id: "Q4",
    title: "최근 일주일 동안 옷을 산적이 있나요?",
    choices: [
      ['none', '구매하지 않았다.'],
      ['one', '1벌 구매했다.'],
      ['two_three', '2~3벌 구매했다.'],
      ['four_plus', '4벌 이상 구매했다.']
    ]
  },
  {
    id: "Q5",
    title: "오늘 하루, 디지털 기기를 얼마나 사용했나요?",
    choices: [
      ['almost_none', '거의 사용하지 않았다.'],
      ['under_one_hour', '1시간 미만으로 사용했다.'],
      ['one_three_hours', '1~3시간 안으로 사용했다.'],
      ['three_plus_hours', '3시간 이상 사용했다.']
    ]
  },
  {
    id: "Q6",
    title: "오늘 하루, 에어컨 혹은 난방을 사용했나요?",
    choices: [
      ['none', '사용하지 않았다.'],
      ['one_three_hours', '1~3시간 사용했다.'],
      ['three_six_hours', '3~6시간 사용했다.'],
      ['six_plus_hours', '6시간 이상 사용했다.']
    ]
  },
  {
    id: "Q7",
    title: "오늘 하루, 물건을 살 때 봉투를 구매하셨나요?",
    choices: [
      ['reusable_bag', '장바구니 혹은 에코백을 사용했다.'],
      ['plastic_bag', '비닐봉투를 구매했다.'],
      ['paper_bag', '종이봉투를 구매했다.'],
      ['none', '구매하지 않았다.']
    ]
  }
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
const orb = document.querySelector('.orb');

function render(){
  const q = questions[index];

  const iconFiles = {
    Q1: 'transport.png',
    Q2: 'delivery.png',
    Q3: 'drink.png',
    Q4: 'clothes.png',
    Q5: 'devices.png',
    Q6: 'aircon.png',
    Q7: 'bag.png'
};

orb.innerHTML = `
    <img
        class="${q.id === 'Q1' ? 'large-icon' : ''}"
        src="/static/images/icons/${iconFiles[q.id]}"
        alt=""
    >
`;
  title.textContent = q.title;
  number.textContent = `Question ${String(index+1).padStart(2,'0')}`;
  progress.textContent = `${String(index+1).padStart(2,'0')} / 07`;
  bar.style.width = `${((index+1)/questions.length)*100}%`;
  choices.innerHTML = '';
  q.choices.forEach(([value,label], choiceIndex) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'answer';

    button.innerHTML = `
      <span class="number">${choiceIndex + 1}</span>
      <span class="label">${label}</span>
      <span class="arrow">›</span>
    `;

    if(answers[q.id] === value) button.classList.add('selected');
    button.addEventListener('click', () => {
      answers[q.id] = value;
      sessionStorage.setItem('earthAnswers', JSON.stringify(answers));
      render();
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
