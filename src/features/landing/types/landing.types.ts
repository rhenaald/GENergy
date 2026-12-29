export interface ProgramStudy {
  code: string;
  tag: string;
  title: string;
  summary: string;
  metric: string;
  image: string;
}

export interface DivisionShowcase {
  num: string;
  name: string;
  short: string;
  detail: string;
}

export interface PortalPillar {
  id: string;
  title: string;
  desc: string;
}

export interface NavSection {
  id: string;
  label: string;
}

export interface HeroMetric {
  val: string;
  label: string;
  cls: string;
}
