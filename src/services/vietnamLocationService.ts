export interface ProvinceOption {
  code: number;
  name: string;
}

export interface WardOption extends ProvinceOption {
  province_code: number;
}

const API_BASE_URL = 'https://provinces.open-api.vn/api/v2';

const isRecord = (value: unknown): value is Record<string, unknown> => (
  typeof value === 'object' && value !== null
);

const isProvinceOption = (value: unknown): value is ProvinceOption => (
  isRecord(value)
  && typeof value.code === 'number'
  && typeof value.name === 'string'
);

const isWardOption = (value: unknown): value is WardOption => (
  isProvinceOption(value)
  && isRecord(value)
  && typeof value.province_code === 'number'
);

const readOptions = async <T>(
  url: string,
  isOption: (value: unknown) => value is T,
): Promise<T[]> => {
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) {
    throw new Error(`Vietnam locations API returned ${response.status}`);
  }

  const payload: unknown = await response.json();
  if (!Array.isArray(payload)) {
    throw new Error('Vietnam locations API returned an invalid response');
  }

  return payload.filter(isOption);
};

export const getVietnamProvinces = async (): Promise<ProvinceOption[]> => {
  const provinces = await readOptions(`${API_BASE_URL}/p/`, isProvinceOption);
  if (provinces.length === 0) {
    throw new Error('Vietnam locations API returned no provinces');
  }
  return provinces.sort((first, second) => first.name.localeCompare(second.name, 'vi'));
};

export const getVietnamWards = async (provinceCode: number): Promise<WardOption[]> => {
  const params = new URLSearchParams({ province: String(provinceCode) });
  const wards = await readOptions(`${API_BASE_URL}/w/?${params}`, isWardOption);
  return wards
    .filter((ward) => ward.province_code === provinceCode)
    .sort((first, second) => first.name.localeCompare(second.name, 'vi'));
};
