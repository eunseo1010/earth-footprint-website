import './style.css';
import {
  environmentalInformation,
  getEnvironmentalObjectName,
} from './information.js';

const container = document.querySelector('#earth-container');
const informationPanel = document.querySelector('#object-information');
const objectTooltip = document.querySelector('#object-tooltip');
const informationTitle = document.querySelector('#object-information-title');
const objectImpact = document.querySelector('#object-impact');
const carbonRelation = document.querySelector('#object-carbon-relation');
const objectImprovement = document.querySelector('#object-improvement');
const closeInformationButton = document.querySelector(
  '#object-information-close',
);
const carbonResetButton = document.querySelector('#carbon-reset');

if (!(container instanceof HTMLElement)) {
  throw new Error('지구를 표시할 컨테이너를 찾을 수 없습니다.');
}

if (
  !(informationPanel instanceof HTMLElement) ||
  !(objectTooltip instanceof HTMLElement) ||
  !(informationTitle instanceof HTMLElement) ||
  !(objectImpact instanceof HTMLElement) ||
  !(carbonRelation instanceof HTMLElement) ||
  !(objectImprovement instanceof HTMLElement) ||
  !(closeInformationButton instanceof HTMLButtonElement) ||
  !(carbonResetButton instanceof HTMLButtonElement)
) {
  throw new Error('환경 정보 UI 요소를 찾을 수 없습니다.');
}

function updateObjectInformation(selection) {
  if (!selection) {
    informationPanel.hidden = true;
    return;
  }

  const information = environmentalInformation[selection.kind];
  if (!information) {
    throw new RangeError(
      `환경 정보를 찾을 수 없는 오브젝트 종류입니다: ${selection.kind}`,
    );
  }

  informationTitle.textContent = getEnvironmentalObjectName(
    selection.name,
    selection.kind,
  );
  objectImpact.textContent = information.impact;
  carbonRelation.textContent = information.carbon;
  objectImprovement.textContent = information.improve;
  informationPanel.hidden = false;
}

function updateObjectTooltip(selection, position) {
  if (!selection || !position) {
    objectTooltip.hidden = true;
    return;
  }

  objectTooltip.textContent = getEnvironmentalObjectName(
    selection.name,
    selection.kind,
  );
  objectTooltip.hidden = false;
  const bounds = objectTooltip.getBoundingClientRect();
  const gap = 14;
  const left =
    position.x + bounds.width + gap > window.innerWidth
      ? position.x - bounds.width - gap
      : position.x + gap;
  const top =
    position.y + bounds.height + gap > window.innerHeight
      ? position.y - bounds.height - gap
      : position.y + gap;
  objectTooltip.style.left = `${Math.max(8, left)}px`;
  objectTooltip.style.top = `${Math.max(8, top)}px`;
}

let earth = null;
let pageIsLeaving = false;

const carbonSlider = document.querySelector('#carbon-slider');
const carbonScore = document.querySelector('#carbon-score');
const carbonStatus = document.querySelector('#carbon-status');

if (
  !(carbonSlider instanceof HTMLInputElement) ||
  !(carbonScore instanceof HTMLOutputElement) ||
  !(carbonStatus instanceof HTMLElement)
) {
  throw new Error('탄소 점수 조절 UI를 찾을 수 없습니다.');
}

const scoreValue = carbonScore.querySelector('.carbon-score__value');

if (!(scoreValue instanceof HTMLElement)) {
  throw new Error('탄소 점수 표시 요소를 찾을 수 없습니다.');
}

const carbonLevels = [
  { max: 25, name: '청정한 지구', key: 'clean', color: '#53d69a' },
  { max: 50, name: '환경 변화', key: 'change', color: '#f0d45c' },
  { max: 75, name: '심각한 오염', key: 'serious', color: '#f29b55' },
  { max: 100, name: '생태계 붕괴', key: 'collapse', color: '#f06b70' },
];

function updateCarbonScore() {
  const score = Number(carbonSlider.value);
  const level = carbonLevels.find((item) => score <= item.max);

  if (!level) {
    throw new RangeError(`탄소 점수가 범위를 벗어났습니다: ${score}`);
  }

  scoreValue.textContent = String(score);
  carbonStatus.textContent = level.name;
  carbonStatus.dataset.level = level.key;
  carbonScore.style.setProperty('--score-color', level.color);
  carbonSlider.setAttribute('aria-valuetext', `${score}점, ${level.name}`);
  carbonSlider.style.setProperty('--score-color', level.color);
  carbonSlider.style.setProperty('--score-progress', `${score}%`);
  earth?.updateCarbonScore(score);
}

carbonSlider.addEventListener('input', updateCarbonScore);
carbonSlider.value = '50';
updateCarbonScore();

const onCloseInformation = () => {
  earth?.clearSelection();
};
const onResetCarbonScore = () => {
  carbonSlider.value = '50';
  updateCarbonScore();
};
const onInformationKeydown = (event) => {
  if (event.key === 'Escape' && !informationPanel.hidden) {
    earth?.clearSelection();
  }
};

closeInformationButton.addEventListener('click', onCloseInformation);
carbonResetButton.addEventListener('click', onResetCarbonScore);
document.addEventListener('keydown', onInformationKeydown);
window.addEventListener(
  'pagehide',
  () => {
    pageIsLeaving = true;
    earth?.dispose();
    document.removeEventListener('keydown', onInformationKeydown);
  },
  { once: true },
);

async function loadEarth() {
  const { createEarth } = await import('./earth.js');
  if (pageIsLeaving) return;

  earth = createEarth(
    container,
    updateObjectInformation,
    updateObjectTooltip,
  );
  earth.updateCarbonScore(Number(carbonSlider.value));
}

void loadEarth().catch((error) => {
  console.error('3D 지구 모듈을 불러오지 못했습니다.', error);
});
