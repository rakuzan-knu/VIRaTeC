-- CreateIndex
CREATE INDEX IF NOT EXISTS "users_visibility_isBlocked_emailVerifiedAt_createdAt_idx" ON "users"("visibility", "isBlocked", "emailVerifiedAt", "createdAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "users_staffRole_idx" ON "users"("staffRole");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "users_languages_idx" ON "users" USING GIN ("languages");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "content_changes_resourceType_isDeleted_idx" ON "content_changes"("resourceType", "isDeleted");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "content_changes_resourceType_createdAt_idx" ON "content_changes"("resourceType", "createdAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "research_papers_primaryFaculty_createdAt_idx" ON "research_papers"("primaryFaculty", "createdAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "projects_tags_idx" ON "projects" USING GIN ("tags");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "publications_type_position_idx" ON "publications"("type", "position");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "community_posts_tags_idx" ON "community_posts" USING GIN ("tags");
