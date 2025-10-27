import { Role } from '../generated/prisma/index.js';

const allRoles = {
    [Role.USER]: ['uploadFiles', 'getFiles', 'manageFiles'],
    [Role.ADMIN]: ['getUsers', 'manageUsers', 'uploadFiles', 'getFiles', 'manageFiles']
};

export const roles = Object.keys(allRoles);
export const roleRights = new Map(Object.entries(allRoles));
