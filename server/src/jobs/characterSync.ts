import cron from 'node-cron';
import axios from 'axios';
import { Character } from '../models';
import { invalidateCache } from '../config/redis';

const RICK_AND_MORTY_API = 'https://rickandmortyapi.com/api/character';

/**
 * Fetches the first page of characters from the public Rick and Morty API
 * and upserts them into the local database.
 */
async function syncCharacters(): Promise<void> {
  console.log('[CronJob] Starting character sync...');
  try {
    const response = await axios.get<{
      results: Array<{
        id: number;
        name: string;
        status: string;
        species: string;
        type: string;
        gender: string;
        origin: { name: string };
        location: { name: string };
        image: string;
        url: string;
      }>;
    }>(RICK_AND_MORTY_API);

    const apiCharacters = response.data.results;

    for (const c of apiCharacters) {
      await Character.upsert({
        externalId: c.id,
        name: c.name,
        status: c.status,
        species: c.species,
        type: c.type || '',
        gender: c.gender,
        origin: c.origin.name,
        location: c.location.name,
        image: c.image,
        url: c.url,
        isDeleted: false,
      });
    }

    // clear all character-related caches after sync
    await invalidateCache('characters:*');
    await invalidateCache('character:*');
    await invalidateCache('filterOptions');

    console.log(`[CronJob] Synced ${apiCharacters.length} characters successfully.`);
  } catch (error) {
    console.error('[CronJob] Character sync failed:', error);
  }
}

/**
 * Schedules the character sync to run every 12 hours.
 */
export function startCronJob(): void {
  // run every 12 hours: at minute 0 of hours 0 and 12
  cron.schedule('0 0,12 * * *', () => {
    syncCharacters();
  });

  console.log('[CronJob] Character sync job scheduled (every 12 hours).');
}
