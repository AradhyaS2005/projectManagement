export const UserRolesEnum = {
    ADMIN: "admin",
    PROJECT_ADMIN: "project_admin",  // this obejct enum defines all the user roles in our system
    MEMBER: "member"
}

export const AvailableUserRoles = Object.values(UserRolesEnum) // passing only the values of the user-roles

export const TaskStatusEnum = {
    TODO: "todo",
    IN_PROGRESS: "in_progress",   // this object enum defines all the tast status in our system
    DONE: "done"
}

export const AvailableTaskStatus = Object.values(TaskStatusEnum) // passing onl the values of the status