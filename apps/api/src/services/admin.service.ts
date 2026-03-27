import { getAnalyticsSnapshot } from "../repositories/admin.repository.js";
import { listDepartments } from "../repositories/request.repository.js";
import { listUsers } from "../repositories/user.repository.js";

export async function getAnalytics() {
  return getAnalyticsSnapshot();
}

export async function getUserDirectory() {
  return listUsers();
}

export async function getDepartmentDirectory() {
  return listDepartments();
}
