export { LoginView } from "./view/LoginView";
export { SettingsView } from "./view/SettingsView";
export { SelectRoleView } from "./view/SelectRoleView";
export { InteractiveIdCard } from "./components/InteractiveIdCard";
export { LogoutButton } from "./components/LogoutButton";
export { ChangePasswordForm } from "./components/ChangePasswordForm";
export { EditProfileForm } from "./components/EditProfileForm";
export { RoleSelectorCard } from "./components/RoleSelectorCard";
export { useSwitchRoleMutation } from "./hooks/use-auth-mutations";
export {
  loginSchema,
  changePasswordSchema,
  updateProfileSchema,
  type LoginInput,
  type ChangePasswordInput,
  type UpdateProfileInput,
} from "./schemas/auth.schema";
export {
  switchActiveRoleSchema,
  type SwitchActiveRoleInput,
} from "./schemas/role-switch.schema";
export type {
  IdCardIdentity,
  InteractiveIdCardProps,
} from "./types/auth.types";
