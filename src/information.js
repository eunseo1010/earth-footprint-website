export const environmentalInformation = {
  car: {
    label: '자동차',
    impact:
      '주행 중 배기가스와 미세먼지를 내보내고, 도로와 주차 공간은 자연 서식지를 줄일 수 있습니다.',
    carbon:
      '휘발유·경유 연소 과정에서 이산화탄소가 발생합니다. 주행 거리와 연료 소비가 많을수록 배출량도 늘어납니다.',
    improve:
      '가까운 거리는 걷거나 자전거를 이용하고, 대중교통·카풀을 선택하거나 연비가 높은 차량을 이용해 보세요.',
  },
  bicycle: {
    label: '자전거',
    impact:
      '주행 중 배기가스가 없고 소음도 적어, 자동차 이동을 대체하면 도시의 공기 질과 생활 환경을 개선하는 데 도움이 됩니다.',
    carbon:
      '운행 과정의 탄소 배출은 매우 적습니다. 제조와 운송 과정의 배출은 있지만, 자동차 대신 이용할수록 이동당 배출량을 줄일 수 있습니다.',
    improve:
      '안전한 자전거 도로와 주차 시설을 이용하고, 자전거를 잘 관리해 오래 사용해 보세요.',
  },
  'delivery-food': {
    label: '배달 음식',
    impact:
      '일회용 용기와 포장재는 쓰레기를 늘리고, 재활용되지 못하면 토양과 바다를 오염시킬 수 있습니다.',
    carbon:
      '포장재의 생산·운송·폐기와 배달 이동 과정에서 온실가스가 발생합니다.',
    improve:
      '다회용기 배달을 선택하고, 일회용 수저를 받지 않으며, 재활용 가능한 포장재를 분리배출해 보세요.',
  },
  factory: {
    label: '공장',
    impact:
      '연료 연소와 생산 과정에서 대기오염 물질과 온실가스가 발생하고, 주변 생태계에도 영향을 줄 수 있습니다.',
    carbon:
      '화석연료를 사용하는 공정과 전력 소비는 산업 부문의 주요 탄소 배출 원인입니다.',
    improve:
      '에너지 효율을 높이고 재생에너지를 사용하며, 배출가스 정화와 자원 재사용을 강화할 수 있습니다.',
  },
  tree: {
    label: '나무',
    impact:
      '나무는 서식지를 제공하고 그늘과 깨끗한 공기를 만드는 데 기여합니다. 산림 훼손은 생태계의 균형을 해칩니다.',
    carbon:
      '나무는 자라는 동안 이산화탄소를 흡수해 저장합니다. 산림이 사라지면 흡수원이 줄고 저장된 탄소가 방출될 수 있습니다.',
    improve:
      '기존 숲과 도시의 나무를 보호하고, 지역 생태에 적합한 나무를 심어 꾸준히 돌봐 주세요.',
  },
};

export function getEnvironmentalObjectName(name, kind) {
  const information = environmentalInformation[kind];

  if (!information) {
    throw new RangeError(`환경 정보를 찾을 수 없는 오브젝트 종류입니다: ${kind}`);
  }

  const number = name.match(/\d+$/)?.[0];
  return number ? `${information.label} #${number}` : information.label;
}
