"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Header from "@/components/common/Header";
import { useMyListData } from "@/hooks/useMyListData";
import AuthLoading from "@/components/listpage/AuthLoading";
import ListSearchSection from "@/components/listpage/ListSearchSection";
import ComingSoonSection from "@/components/listpage/ComingSoonSection";
import DesktopCategoryTabs from "@/components/listpage/DesktopCategoryTabs";
import MobileListSelector from "@/components/listpage/MobileListSelector";
import ListItemsGrid from "@/components/listpage/ListItemsGrid";
import SignInPrompt from "../../components/listpage/SignInPromt";

export default function MyListPage() {
  const {
    user,
    authLoading,
    signInWithGoogle,
    categories,
    activeCategoryId,
    setActiveCategoryId,
    isLoadingCategories,
    newCategoryName,
    setNewCategoryName,
    isCreating,
    renamingId,
    setRenamingId,
    renameValue,
    setRenameValue,
    handleCreateCategory,
    handleDeleteCategory,
    handleRename,
    categoryCounts,
    items,
    sortedItems,
    isLoadingItems,
    handleRemoveItem,
    showNewListInput,
    setShowNewListInput,
    categoriesExpanded,
    setCategoriesExpanded,
    mobileListSelectorRef,
    ratings,
    openRatingKey,
    setOpenRatingKey,
    handleSetRating,
    progress,
    openProgressId,
    setOpenProgressId,
    handleSetProgress,
    handleClearProgress,
    upcomingItems,
    daysUntil,
    notifStatus,
    requestNotificationPermission,
    moveTarget,
    setMoveTarget,
    isMoving,
    handleMoveItem,
    searchQuery,
    setSearchQuery,
    searchResults,
    isSearching,
    searchError,
    handleItemAdded,
  } = useMyListData();

  if (authLoading) return <AuthLoading />;
  if (!user) return <SignInPrompt signInWithGoogle={signInWithGoogle} />;

  const showingSearch = searchQuery.trim().length > 0;
  const activeCategoryName =
    categories.find((c) => c.id === activeCategoryId)?.name || "Select a list";
  const activeCategoryCount = activeCategoryId
    ? categoryCounts[activeCategoryId] || 0
    : 0;

  return (
    <div className="min-h-screen">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <ListSearchSection
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          searchResults={searchResults}
          isSearching={isSearching}
          searchError={searchError}
          ratings={ratings}
          openRatingKey={openRatingKey}
          setOpenRatingKey={setOpenRatingKey}
          handleSetRating={handleSetRating}
          handleItemAdded={handleItemAdded}
        />

        {!showingSearch && (
          <>
            <ComingSoonSection
              upcomingItems={upcomingItems}
              daysUntil={daysUntil}
              notifStatus={notifStatus}
              requestNotificationPermission={requestNotificationPermission}
            />

            <DesktopCategoryTabs
              categories={categories}
              isLoadingCategories={isLoadingCategories}
              activeCategoryId={activeCategoryId}
              setActiveCategoryId={setActiveCategoryId}
              categoryCounts={categoryCounts}
              renamingId={renamingId}
              setRenamingId={setRenamingId}
              renameValue={renameValue}
              setRenameValue={setRenameValue}
              handleRename={handleRename}
              handleDeleteCategory={handleDeleteCategory}
              showNewListInput={showNewListInput}
              setShowNewListInput={setShowNewListInput}
              newCategoryName={newCategoryName}
              setNewCategoryName={setNewCategoryName}
              handleCreateCategory={handleCreateCategory}
              isCreating={isCreating}
            />

            <MobileListSelector
              mobileListSelectorRef={mobileListSelectorRef}
              categoriesExpanded={categoriesExpanded}
              setCategoriesExpanded={setCategoriesExpanded}
              activeCategoryName={activeCategoryName}
              activeCategoryCount={activeCategoryCount}
              isLoadingCategories={isLoadingCategories}
              categories={categories}
              activeCategoryId={activeCategoryId}
              setActiveCategoryId={setActiveCategoryId}
              categoryCounts={categoryCounts}
              renamingId={renamingId}
              setRenamingId={setRenamingId}
              renameValue={renameValue}
              setRenameValue={setRenameValue}
              handleRename={handleRename}
              handleDeleteCategory={handleDeleteCategory}
              newCategoryName={newCategoryName}
              setNewCategoryName={setNewCategoryName}
              handleCreateCategory={handleCreateCategory}
              isCreating={isCreating}
            />

            <ListItemsGrid
              isLoadingItems={isLoadingItems}
              items={items}
              sortedItems={sortedItems}
              categories={categories}
              categoryCounts={categoryCounts}
              ratings={ratings}
              openRatingKey={openRatingKey}
              setOpenRatingKey={setOpenRatingKey}
              handleSetRating={handleSetRating}
              progress={progress}
              openProgressId={openProgressId}
              setOpenProgressId={setOpenProgressId}
              handleSetProgress={handleSetProgress}
              handleClearProgress={handleClearProgress}
              handleRemoveItem={handleRemoveItem}
              moveTarget={moveTarget}
              setMoveTarget={setMoveTarget}
              isMoving={isMoving}
              handleMoveItem={handleMoveItem}
            />
          </>
        )}
      </div>
    </div>
  );
}
