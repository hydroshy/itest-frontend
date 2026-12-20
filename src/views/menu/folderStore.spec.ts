import assert from 'node:assert/strict';
import { createMenuFolderStore, createFolderSelection, folderViewPermission, canViewFolder, FOLDER_STORAGE_KEY, SELECTION_STORAGE_KEY } from './folderStore';

class MemoryStorage {
  private data = new Map<string, string>();
  getItem(k: string) { return this.data.get(k) ?? null; }
  setItem(k: string, v: string) { this.data.set(k, v); }
  removeItem(k: string) { this.data.delete(k); }
  clear() { this.data.clear(); }
}

function makeStore(storage = new MemoryStorage(), userId = 'u-1') {
  const selection = createFolderSelection(storage, userId);
  return createMenuFolderStore(storage, userId, selection);
}

// 1. Key scope theo user id
{
  const storage = new MemoryStorage();
  const s = makeStore(storage, 'admin-42');
  s.createFolder('Debug');
  assert.ok(
    storage.getItem(`${FOLDER_STORAGE_KEY}:admin-42`),
    'phải lưu dưới key có user id'
  );
  assert.equal(storage.getItem(`${FOLDER_STORAGE_KEY}:other`), null);
  console.log('✓ scope key theo user id');
}

// 2. Chưa có folder thì rỗng (flat-grid fallback)
{
  const s = makeStore();
  assert.deepEqual(s.folders.value, []);
  assert.equal(s.cardFolderId('card-1'), null);
  console.log('✓ fallback rỗng khi chưa có folder');
}

// 3. Tạo / đổi tên / xoá folder
{
  const s = makeStore();
  const a = s.createFolder('A');
  const b = s.createFolder('B');
  assert.equal(s.folders.value.length, 2);
  s.renameFolder(a.id, 'A mới');
  assert.equal(s.folders.value[0].name, 'A mới');
  s.removeFolder(b.id);
  assert.equal(s.folders.value.length, 1);
  console.log('✓ CRUD folder');
}

// 4. Gán card vào folder; gán lại sẽ dời card, không nhân bản
{
  const s = makeStore();
  const a = s.createFolder('A');
  const b = s.createFolder('B');
  s.assignCard('card-1', a.id);
  s.assignCard('card-2', a.id);
  s.assignCard('card-1', b.id);
  assert.equal(s.cardFolderId('card-1'), b.id);
  assert.deepEqual(s.cardsInFolder(a.id), ['card-2']);
  assert.deepEqual(s.cardsInFolder(b.id), ['card-1']);
  console.log('✓ gán card vào folder, dời không nhân bản');
}

// 5. Xoá folder thì card về lại chưa gán
{
  const s = makeStore();
  const a = s.createFolder('A');
  s.assignCard('card-1', a.id);
  s.removeFolder(a.id);
  assert.equal(s.cardFolderId('card-1'), null);
  console.log('✓ xoá folder giải phóng card');
}

// 6. localStorage hỏng thì không crash, vẫn trả rỗng
{
  const storage = new MemoryStorage();
  storage.setItem(`${FOLDER_STORAGE_KEY}:u-1`, '{khong phai json');
  const s = makeStore(storage, 'u-1');
  assert.deepEqual(s.folders.value, []);
  console.log('✓ chịu localStorage hỏng');
}

// 7. Bộ chọn folder: scope user, persist, clear khi folder bị xoá
{
  const storage = new MemoryStorage();
  const selection = createFolderSelection(storage, 'u-1');
  const store = createMenuFolderStore(storage, 'u-1', selection);
  const folder = store.createFolder('Dash folder');
  selection.value = folder.id;
  assert.equal(storage.getItem(`${SELECTION_STORAGE_KEY}:u-1`), folder.id);
  assert.equal(storage.getItem(`${SELECTION_STORAGE_KEY}:u-2`), null);

  const other = createFolderSelection(storage, 'u-2');
  assert.equal(other.value, null, 'user khác không thừa kế selection');

  store.removeFolder(folder.id);
  assert.equal(selection.value, null, 'xoá folder đang chọn thì selection clear');
  console.log('✓ selection: scope user, persist, clear khi xoá folder');
}

// 8. Folder view-permission: key name, fail-closed, backward-compatible, admin/*
{
  const storage = new MemoryStorage();
  const s = makeStore(storage, 'u-1');
  const folder = s.createFolder('RBAC folder');
  assert.equal(folderViewPermission(folder.id), `menu:folder:${folder.id}:view`);

  // Folder cũ (không có viewPermission) → user thường KHÔNG thấy, admin thấy
  assert.equal(canViewFolder(folder, false, []), false, 'fail-closed khi chưa gán permission');
  assert.equal(canViewFolder(folder, true, []), true, 'admin thấy mọi folder');

  s.setViewPermission(folder.id, folderViewPermission(folder.id));
  assert.equal(canViewFolder(folder, false, [folderViewPermission(folder.id)]), true);
  assert.equal(canViewFolder(folder, false, []), false);
  assert.equal(canViewFolder(folder, false, ['*']), true, 'permission * thấy mọi folder');

  // Backward-compatible: JSON cũ không bị mất field khi đọc lại
  const raw = JSON.parse(storage.getItem(`${FOLDER_STORAGE_KEY}:u-1`)!);
  assert.equal(raw.folders[0].viewPermission, folderViewPermission(folder.id));

  // Xoá permission → về fail-closed
  s.setViewPermission(folder.id, null);
  assert.equal(canViewFolder(s.folders.value[0], false, [folderViewPermission(folder.id)]), false);
  console.log('✓ folder view-permission: key, fail-closed, admin/*, backward-compatible');
}

console.log('ALL folderStore specs passed');
