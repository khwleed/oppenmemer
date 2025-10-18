import { writeFile, mkdir, readFile } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

// Storage directory for data files
const getStorageDir = () => join(process.cwd(), '.data');
const getDataFilePath = (key: string) => join(getStorageDir(), `${key.replace(/:/g, '_')}.json`);
const getExploreListPath = () => join(getStorageDir(), 'explore-list.json');

// Ensure storage directory exists
async function ensureStorageDir() {
  const dir = getStorageDir();
  if (!existsSync(dir)) {
    await mkdir(dir, { recursive: true });
  }
}

// Upload image - uses local file system
export async function uploadImage(
  filename: string,
  buffer: Buffer
): Promise<string> {
  // Use local file system
  const uploadDir = join(process.cwd(), 'public', 'uploads');

  // Create uploads directory if it doesn't exist
  if (!existsSync(uploadDir)) {
    await mkdir(uploadDir, { recursive: true });
  }

  const uniqueName = `${Date.now()}-${filename}`;
  const filePath = join(uploadDir, uniqueName);

  await writeFile(filePath, buffer);

  return `/uploads/${uniqueName}`;
}

// Store data - uses file-based storage
export async function storeData(key: string, value: any): Promise<void> {
  await ensureStorageDir();
  const filePath = getDataFilePath(key);
  await writeFile(filePath, JSON.stringify(value, null, 2));
}

// Get data - uses file-based storage
export async function getData(key: string): Promise<any> {
  try {
    const filePath = getDataFilePath(key);
    if (!existsSync(filePath)) {
      return null;
    }
    const data = await readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading data for key ${key}:`, error);
    return null;
  }
}

// Add to explore list
export async function addToExploreList(memeId: string): Promise<void> {
  await ensureStorageDir();
  const listPath = getExploreListPath();

  let exploreList: string[] = [];
  if (existsSync(listPath)) {
    try {
      const data = await readFile(listPath, 'utf-8');
      exploreList = JSON.parse(data);
    } catch (error) {
      console.error('Error reading explore list:', error);
    }
  }

  // Prevent duplicates - only add if not already in the list
  if (!exploreList.includes(memeId)) {
    // Add to beginning of list (most recent first)
    exploreList.unshift(memeId);
  }

  await writeFile(listPath, JSON.stringify(exploreList, null, 2));
}

// Get explore list with pagination
export async function getExploreList(
  offset: number,
  limit: number
): Promise<{ items: string[]; total: number }> {
  try {
    const listPath = getExploreListPath();
    if (!existsSync(listPath)) {
      return { items: [], total: 0 };
    }

    const data = await readFile(listPath, 'utf-8');
    const exploreList: string[] = JSON.parse(data);
    const items = exploreList.slice(offset, offset + limit);
    return { items, total: exploreList.length };
  } catch (error) {
    console.error('Error reading explore list:', error);
    return { items: [], total: 0 };
  }
}

// Cache lore data
export async function cacheLore(key: string, value: any): Promise<void> {
  await storeData(key, value);
}
