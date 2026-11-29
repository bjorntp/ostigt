import type { AxiosInstance } from 'axios';
import type { CheeseFilter } from '../../domain/Cheese/CheeseFilter';
import type { IMeResponseDTO } from '../../dto/Auth/MeResponseDTO';
import type { ICheeseDetailDTO } from '../../dto/Cheese/CheeseDetailDTO';
import type { ICheeseRequestDTO } from '../../dto/Cheese/CheeseRequestDTO';
import type { ICheeseSummaryDTO } from '../../dto/Cheese/CheeseSummaryDTO';
import type { ITastingRequestDTO } from '../../dto/Tasting/TastingRequestDTO';
import type { ITastingResponseDTO } from '../../dto/Tasting/TastingResponseDTO';
import { ClientHelper } from './ClientHelper';
import { httpClient } from './httpClient';

/** Typed calls to the Ostigt backend. Returns wire DTOs; mapping to domain objects happens in the hooks. */
export class OstigtClient {
  constructor(private readonly client: AxiosInstance) {}

  /** The logged-in user, or null when there is no valid session. */
  async getMe(): Promise<IMeResponseDTO | null> {
    try {
      return (await this.client.get<IMeResponseDTO>('/api/auth/me')).data;
    } catch (error) {
      if (ClientHelper.isUnauthorized(error)) {
        return null;
      }
      throw error;
    }
  }

  async login(username: string, password: string): Promise<void> {
    await this.client.post('/api/auth/login', new URLSearchParams({ username, password }));
  }

  async logout(): Promise<void> {
    await this.client.post('/api/auth/logout');
  }

  async getCheeses(filter: CheeseFilter): Promise<ICheeseSummaryDTO[]> {
    const { query, milk, types, sort } = filter;
    const params = {
      q: query.trim() || undefined,
      milk: milk ?? undefined,
      type: types,
      sort,
    };
    return (await this.client.get<ICheeseSummaryDTO[]>('/api/cheeses', { params })).data;
  }

  async getCheese(id: string): Promise<ICheeseDetailDTO> {
    return (await this.client.get<ICheeseDetailDTO>(`/api/cheeses/${id}`)).data;
  }

  async createCheese(body: ICheeseRequestDTO): Promise<ICheeseDetailDTO> {
    return (await this.client.post<ICheeseDetailDTO>('/api/cheeses', body)).data;
  }

  async updateCheese(id: string, body: ICheeseRequestDTO): Promise<ICheeseDetailDTO> {
    return (await this.client.put<ICheeseDetailDTO>(`/api/cheeses/${id}`, body)).data;
  }

  async deleteCheese(id: string): Promise<void> {
    await this.client.delete(`/api/cheeses/${id}`);
  }

  async addTasting(cheeseId: string, body: ITastingRequestDTO): Promise<ITastingResponseDTO> {
    return (await this.client.post<ITastingResponseDTO>(`/api/cheeses/${cheeseId}/tastings`, body)).data;
  }

  async updateTasting(id: string, body: ITastingRequestDTO): Promise<ITastingResponseDTO> {
    return (await this.client.put<ITastingResponseDTO>(`/api/tastings/${id}`, body)).data;
  }

  async deleteTasting(id: string): Promise<void> {
    await this.client.delete(`/api/tastings/${id}`);
  }
}

export const ostigtClient = new OstigtClient(httpClient);
