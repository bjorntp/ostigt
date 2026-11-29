import type { User } from '../../domain/User/User';

export interface IMeResponseDTO {
  username: string;
}

export const MeResponseDTO = {
  toUser: function (dto: IMeResponseDTO): User {
    const { username } = dto;
    return { username };
  },
};
