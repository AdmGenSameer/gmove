# GMOVE Full Logs

- **Source database:** `/home/samarcher/.local/share/gmove/gmove.db`
- **Operations:** 12
- **Transfer items:** 26
- **Log events:** 468

## Operations Summary

| ID | Started | Completed | Status | Items | Bytes | Source | Destination | Dry Run | Notes |
|---|---|---|---|---:|---:|---|---|---|---|
| 1 | 2026-09-19 11:55:14.544980947 +0000 UTC | 2026-09-19 11:55:14.649255297 +0000 UTC | COMPLETED_WITH_ERRORS | 2 | 14,031,484,296 | /mnt/nextcloud-hdd/movies | gdrive:Movies | False |  |
| 2 | 2026-09-19 17:39:05.000295789 +0000 UTC | 2026-09-20 05:13:57.945320464 +0000 UTC | COMPLETED_WITH_ERRORS | 2 | 14,031,484,296 | /mnt/nextcloud-hdd/movies | gdrive:Movies | False |  |
| 3 | 2026-09-20 05:14:19.954856723 +0000 UTC | 2026-09-20 05:14:20.04933267 +0000 UTC | COMPLETED_WITH_ERRORS | 2 | 14,031,484,296 | /mnt/nextcloud-hdd/movies | gdrive:Movies | False |  |
| 4 | 2026-09-20 05:25:11.709208913 +0000 UTC | 2026-09-20 08:03:44.457598986 +0000 UTC | COMPLETED | 4 | 21,355,827,478 | /mnt/nextcloud-hdd/movies | gdrive:Movies | False |  |
| 5 | 2026-09-26 08:10:58.868214521 +0000 UTC | 2026-09-26 10:59:58.434661538 +0000 UTC | COMPLETED | 3 | 17,790,243,068 | /mnt/nextcloud-hdd/movies | gdrive:Movies | False |  |
| 6 | 2026-09-29 18:32:17.546367139 +0000 UTC | 2026-09-29 21:36:11.954071722 +0000 UTC | COMPLETED_WITH_ERRORS | 1 | 19,842,416,283 | /mnt/nextcloud-hdd/movies | gdrive:Movies | False |  |
| 7 | 2026-10-06 14:46:25.567369902 +0000 UTC |  | RUNNING | 2 | 27,578,809,538 | /mnt/nextcloud-hdd/movies | gdrive:Movies | False |  |
| 8 | 2026-10-06 15:55:54.702089638 +0000 UTC | 2026-10-06 17:13:07.238430151 +0000 UTC | COMPLETED_WITH_ERRORS | 2 | 27,578,809,538 | /mnt/nextcloud-hdd/movies | gdrive:Movies | False |  |
| 9 | 2026-12-01 05:27:21.843951695 +0000 UTC | 2026-12-01 05:41:57.920599472 +0000 UTC | COMPLETED | 1 | 3,976,321,027 | /mnt/nextcloud-hdd/movies | gdrive:Movies | False |  |
| 10 | 2026-12-02 13:10:00.154854561 +0000 UTC |  | RUNNING | 1 | 43,151,545,408 | /mnt/nextcloud-hdd/movies | gdrive:Movies | False |  |
| 11 | 2026-12-06 12:11:43.227971467 +0000 UTC | 2026-12-06 13:01:00.216288893 +0000 UTC | COMPLETED | 2 | 16,279,717,290 | /mnt/nextcloud-hdd/movies | gdrive:Movies | False |  |
| 12 | 2026-12-12 02:40:04.197543284 +0000 UTC |  | RUNNING | 4 | 25,867,132,712 | /mnt/nextcloud-hdd/movies | gdrive:Movies | False |  |

## Transfer Items

| ID | Op | Name | Status | Verification | Size (bytes) | Error |
|---|---:|---|---|---|---:|---|
| 1 | 1 | Jupiter Ascending (2015) | FAILED | ERROR | 2,094,715,922 | rclone copy failed: exit status 1 |
| 2 | 1 | One Battle After Another (2025) | FAILED | ERROR | 11,936,768,374 | rclone copy failed: exit status 1 |
| 3 | 2 | Jupiter Ascending (2015) | VERIFIED | MATCHED | 2,094,715,922 |  |
| 4 | 2 | One Battle After Another (2025) | FAILED | ERROR | 11,936,768,374 | rclone copy failed: Failed to load config file "/home/samarcher/.config/rclone/rclone.conf": open /home/samarcher/.config/rclone/rclone.conf: permission denied |
| 5 | 3 | Jupiter Ascending (2015) | FAILED | ERROR | 2,094,715,922 | rclone copy failed: Failed to load config file "/home/samarcher/.config/rclone/rclone.conf": open /home/samarcher/.config/rclone/rclone.conf: permission denied |
| 6 | 3 | One Battle After Another (2025) | FAILED | ERROR | 11,936,768,374 | rclone copy failed: Failed to load config file "/home/samarcher/.config/rclone/rclone.conf": open /home/samarcher/.config/rclone/rclone.conf: permission denied |
| 7 | 4 | One Battle After Another (2025) | VERIFIED | MATCHED | 11,936,768,374 |  |
| 8 | 4 | The Hobbit An Unexpected Journey (2012) | VERIFIED | MATCHED | 3,342,546,968 |  |
| 9 | 4 | The Martian (2015) | VERIFIED | MATCHED | 3,499,574,741 |  |
| 10 | 4 | The Pale Blue Eye (2022) | VERIFIED | MATCHED | 2,576,937,395 |  |
| 11 | 5 | Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988) | VERIFIED | MATCHED | 13,904,119,844 |  |
| 12 | 5 | Snatch (2000) | VERIFIED | MATCHED | 1,758,358,798 |  |
| 13 | 5 | The Ministry of Ungentlemanly Warfare (2024) | VERIFIED | MATCHED | 2,127,764,426 |  |
| 14 | 6 | Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv | FAILED | ERROR | 19,842,416,283 | verification failed: rclone check returned error: exit status 1 |
| 15 | 7 | Incendies (2010) | TRANSFERRING | UNVERIFIED | 7,736,393,255 |  |
| 16 | 7 | Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv | PENDING | UNVERIFIED | 19,842,416,283 |  |
| 17 | 8 | Incendies (2010) | VERIFIED | MATCHED | 7,736,393,255 |  |
| 18 | 8 | Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv | FAILED | ERROR | 19,842,416,283 | verification failed: rclone check returned error: exit status 1 |
| 19 | 9 | The Wailing (2016) | VERIFIED | MATCHED | 3,976,321,027 |  |
| 20 | 10 | Project.Hail.Mary.2026.1080p.BluRay.Remux.MULTi.TrueHD.Atmos.H264-BTM | VERIFYING | UNVERIFIED | 43,151,545,408 |  |
| 21 | 11 | Skyfall (2012) | VERIFIED | MATCHED | 9,608,556,358 |  |
| 22 | 11 | Tower Heist (2011) | VERIFIED | MATCHED | 6,671,160,932 |  |
| 23 | 12 | Drishyam 3 The Conclusion (2026) (UHD WEBRip 1080p AV1 SDR EAC3) HINDI [OEP][58106477].mkv | FAILED | ERROR | 6,369,104,745 | verification failed: rclone check returned error: exit status 1 |
| 24 | 12 | Skyfall (2012) | VERIFYING | UNVERIFIED | 9,608,556,358 |  |
| 25 | 12 | Tower Heist (2011) | PENDING | UNVERIFIED | 6,671,160,932 |  |
| 26 | 12 | www.UIndex.org    -    The Bourne Identity 2002 NORDiC 1080p AMZN WEB-DL AV1-NORViNE | PENDING | UNVERIFIED | 3,218,310,677 |  |

## All Events (Chronological, Oldest to Newest)

```text
#001  2026-09-19 11:55:07.896884277 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.5 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#002  2026-09-19 11:55:07.896889818 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#003  2026-09-19 11:55:07.94427803 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#004  2026-09-19 11:55:07.944720073 +0000 UTC  [INFO ] [scanner ] -      Scanning source directory: /mnt/nextcloud-hdd/movies
#005  2026-09-19 11:55:07.944769298 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Cloudbackup
#006  2026-09-19 11:55:07.944826624 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Music
#007  2026-09-19 11:55:07.9449315 +0000 UTC  [INFO ] [scanner ] -      Completed scan of /mnt/nextcloud-hdd/movies: 9 media items found
#008  2026-09-19 11:55:07.945267761 +0000 UTC  [INFO ] [tui     ] -      Scan finished: 9 media items discovered
#009  2026-09-19 11:55:14.599957409 +0000 UTC  [ERROR] [transfer] op#1   Transfer failed
      ↳ Item Jupiter Ascending (2015): rclone copy failed: exit status 1
#010  2026-09-19 11:55:14.649032771 +0000 UTC  [ERROR] [transfer] op#1   Transfer failed
      ↳ Item One Battle After Another (2025): rclone copy failed: exit status 1
#011  2026-09-19 11:55:14.649187834 +0000 UTC  [INFO ] [transfer] op#1   Batch completed
      ↳ Verified: 0, Failed: 2
#012  2026-09-19 11:55:14.545220433 +0000 UTC  [INFO ] [transfer] op#1   Created migration operation #1 (2 items, 2 files, 14031484296 bytes, dryRun=false)
#013  2026-09-19 11:55:14.54608952 +0000 UTC  [INFO ] [tui     ] op#1   Transfer screen active for operation #1 (2 items)
#014  2026-09-19 11:55:14.546507935 +0000 UTC  [INFO ] [transfer] op#1   Executing batch of 2 items (total: 13.1 GB)
#015  2026-09-19 11:55:14.546514272 +0000 UTC  [INFO ] [transfer] op#1   Starting transfer for item 1/2: Jupiter Ascending (2015) (2.0 GB)
#016  2026-09-19 11:55:14.546579813 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/Jupiter Ascending (2015) -> gdrive:Movies/Jupiter Ascending (2015)
#017  2026-09-19 11:55:14.599774349 +0000 UTC  [ERROR] [rclone  ] -      Copy failed (/mnt/nextcloud-hdd/movies/Jupiter Ascending (2015) -> gdrive:Movies/Jupiter Ascending (2015)): exit status 1
#018  2026-09-19 11:55:14.600057416 +0000 UTC  [ERROR] [transfer] op#1   Transfer failed for item Jupiter Ascending (2015): rclone copy failed: exit status 1
#019  2026-09-19 11:55:14.600068983 +0000 UTC  [INFO ] [transfer] op#1   Starting transfer for item 2/2: One Battle After Another (2025) (11.1 GB)
#020  2026-09-19 11:55:14.600148964 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/One Battle After Another (2025) -> gdrive:Movies/One Battle After Another (2025)
#021  2026-09-19 11:55:14.64885506 +0000 UTC  [ERROR] [rclone  ] -      Copy failed (/mnt/nextcloud-hdd/movies/One Battle After Another (2025) -> gdrive:Movies/One Battle After Another (2025)): exit status 1
#022  2026-09-19 11:55:14.649182957 +0000 UTC  [ERROR] [transfer] op#1   Transfer failed for item One Battle After Another (2025): rclone copy failed: exit status 1
#023  2026-09-19 11:55:14.649187054 +0000 UTC  [INFO ] [transfer] op#1   Batch completed: 0 verified, 2 failed
#024  2026-09-19 11:55:22.918137154 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.5 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#025  2026-09-19 11:55:22.918141126 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#026  2026-09-19 17:37:15.92140798 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.5 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#027  2026-09-19 17:37:15.921411994 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#028  2026-09-19 17:37:15.96555574 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#029  2026-09-19 17:37:15.998153468 +0000 UTC  [ERROR] [rclone  ] -      failed to list rclone remotes: 2026/09/19 23:07:15 CRITICAL: Failed to load config file "/home/samarcher/.config/rclone/rclone.conf": open /home/samarcher/.config/rclone/rclone.conf: permission denied (exit status 1)
#030  2026-09-19 17:38:49.219772937 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.5 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#031  2026-09-19 17:38:49.2197752 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#032  2026-09-19 17:38:49.260457873 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#033  2026-09-19 17:38:49.292959367 +0000 UTC  [INFO ] [rclone  ] -      Found 1 configured remotes: gdrive
#034  2026-09-19 17:38:57.074409996 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.5 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#035  2026-09-19 17:38:57.074412666 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#036  2026-09-19 17:38:57.11457725 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#037  2026-09-19 17:38:57.115009805 +0000 UTC  [INFO ] [scanner ] -      Scanning source directory: /mnt/nextcloud-hdd/movies
#038  2026-09-19 17:38:57.115054723 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Cloudbackup
#039  2026-09-19 17:38:57.115097418 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Music
#040  2026-09-19 17:38:57.115185979 +0000 UTC  [INFO ] [scanner ] -      Completed scan of /mnt/nextcloud-hdd/movies: 9 media items found
#041  2026-09-19 17:38:57.115390981 +0000 UTC  [INFO ] [tui     ] -      Scan finished: 9 media items discovered
#042  2026-09-19 17:39:05.000945241 +0000 UTC  [INFO ] [transfer] op#2   Created migration operation #2 (2 items, 2 files, 14031484296 bytes, dryRun=false)
#043  2026-09-19 17:39:05.003131627 +0000 UTC  [INFO ] [tui     ] op#2   Transfer screen active for operation #2 (2 items)
#044  2026-09-19 17:39:05.004425895 +0000 UTC  [INFO ] [transfer] op#2   Executing batch of 2 items (total: 13.1 GB)
#045  2026-09-19 17:39:05.004445886 +0000 UTC  [INFO ] [transfer] op#2   Starting transfer for item 1/2: Jupiter Ascending (2015) (2.0 GB)
#046  2026-09-19 17:39:05.004682688 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/Jupiter Ascending (2015) -> gdrive:Movies/Jupiter Ascending (2015)
#047  2026-09-19 17:53:54.885070625 +0000 UTC  [INFO ] [rclone  ] -      Copy completed successfully: /mnt/nextcloud-hdd/movies/Jupiter Ascending (2015) -> gdrive:Movies/Jupiter Ascending (2015)
#048  2026-09-19 17:53:54.885319614 +0000 UTC  [INFO ] [transfer] op#2   Transfer finished for item Jupiter Ascending (2015), starting verification
#049  2026-09-19 17:53:54.885327643 +0000 UTC  [INFO ] [verifier] op#2   Starting verification for item #3 (Jupiter Ascending (2015))
#050  2026-09-19 17:53:54.88544964 +0000 UTC  [INFO ] [rclone  ] -      Check starting: /mnt/nextcloud-hdd/movies/Jupiter Ascending (2015) vs gdrive:Movies/Jupiter Ascending (2015) (oneWay=true)
#051  2026-09-19 17:54:21.966757298 +0000 UTC  [INFO ] [verifier] op#2   Item verified successfully
      ↳ Item: Jupiter Ascending (2015)
#052  2026-09-19 17:54:21.963448089 +0000 UTC  [INFO ] [rclone  ] -      Check verified: 1 matching files, 0 differences between /mnt/nextcloud-hdd/movies/Jupiter Ascending (2015) and gdrive:Movies/Jupiter Ascending (2015)
#053  2026-09-19 17:54:21.966897613 +0000 UTC  [INFO ] [verifier] op#2   Item verified successfully on Google Drive: Jupiter Ascending (2015)
#054  2026-09-19 17:54:21.966902668 +0000 UTC  [INFO ] [transfer] op#2   Item Jupiter Ascending (2015) verified successfully
#055  2026-09-19 17:54:21.966909347 +0000 UTC  [INFO ] [transfer] op#2   Starting transfer for item 2/2: One Battle After Another (2025) (11.1 GB)
#056  2026-09-19 17:54:21.966997154 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/One Battle After Another (2025) -> gdrive:Movies/One Battle After Another (2025)
#057  2026-09-19 18:45:26.619944645 +0000 UTC  [ERROR] [rclone  ] -      rclone stderr error: Failed to read config file - using previous config: open /home/samarcher/.config/rclone/rclone.conf: permission denied
#058  2026-09-19 18:45:27.006135807 +0000 UTC  [ERROR] [rclone  ] -      rclone stderr error: Failed to read config file - using previous config: open /home/samarcher/.config/rclone/rclone.conf: permission denied
#059  2026-09-19 18:45:27.006378447 +0000 UTC  [ERROR] [rclone  ] -      rclone stderr error: Failed to read config file - using previous config: open /home/samarcher/.config/rclone/rclone.conf: permission denied
#060  2026-09-20 05:12:53.796888332 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#061  2026-09-20 05:12:53.796902844 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#062  2026-09-20 05:13:57.944987823 +0000 UTC  [ERROR] [transfer] op#2   Transfer failed
      ↳ Item One Battle After Another (2025): rclone copy failed: Failed to load config file "/home/samarcher/.config/rclone/rclone.conf": open /home/samarcher/.config/rclone/rclone.conf: permission denied
#063  2026-09-20 05:13:57.945173442 +0000 UTC  [INFO ] [transfer] op#2   Batch completed
      ↳ Verified: 1, Failed: 1
#064  2026-09-20 05:13:57.817651867 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#065  2026-09-20 05:13:57.817658546 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#066  2026-09-20 05:13:57.822184209 +0000 UTC  [INFO ] [transfer] op#2   Executing batch of 2 items (total: 13.1 GB)
#067  2026-09-20 05:13:57.82219553 +0000 UTC  [INFO ] [transfer] op#2   Starting transfer for item 2/2: One Battle After Another (2025) (11.1 GB)
#068  2026-09-20 05:13:57.822329001 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/One Battle After Another (2025) -> gdrive:Movies/One Battle After Another (2025)
#069  2026-09-20 05:13:57.942509406 +0000 UTC  [ERROR] [rclone  ] -      rclone critical: Failed to load config file "/home/samarcher/.config/rclone/rclone.conf": open /home/samarcher/.config/rclone/rclone.conf: permission denied
#070  2026-09-20 05:13:57.944774945 +0000 UTC  [ERROR] [rclone  ] -      Copy failed with message (/mnt/nextcloud-hdd/movies/One Battle After Another (2025) -> gdrive:Movies/One Battle After Another (2025)): Failed to load config file "/home/samarcher/.config/rclone/rclone.conf": open /home/samarcher/.config/rclone/rclone.conf: permission denied (exit status 1)
#071  2026-09-20 05:13:57.945137442 +0000 UTC  [ERROR] [transfer] op#2   Transfer failed for item One Battle After Another (2025): rclone copy failed: Failed to load config file "/home/samarcher/.config/rclone/rclone.conf": open /home/samarcher/.config/rclone/rclone.conf: permission denied
#072  2026-09-20 05:13:57.945172046 +0000 UTC  [INFO ] [transfer] op#2   Batch completed: 1 verified, 1 failed
#073  2026-09-20 05:14:10.700379389 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#074  2026-09-20 05:14:10.700386792 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#075  2026-09-20 05:14:10.767852658 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#076  2026-09-20 05:14:10.768586613 +0000 UTC  [INFO ] [scanner ] -      Scanning source directory: /mnt/nextcloud-hdd/movies
#077  2026-09-20 05:14:10.768652371 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Cloudbackup
#078  2026-09-20 05:14:10.774536848 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Music
#079  2026-09-20 05:14:10.796011262 +0000 UTC  [INFO ] [scanner ] -      Completed scan of /mnt/nextcloud-hdd/movies: 9 media items found
#080  2026-09-20 05:14:10.79603901 +0000 UTC  [INFO ] [tui     ] -      Scan finished: 9 media items discovered
#081  2026-09-20 05:14:20.004945999 +0000 UTC  [ERROR] [transfer] op#3   Transfer failed
      ↳ Item Jupiter Ascending (2015): rclone copy failed: Failed to load config file "/home/samarcher/.config/rclone/rclone.conf": open /home/samarcher/.config/rclone/rclone.conf: permission denied
#082  2026-09-20 05:14:20.04890633 +0000 UTC  [ERROR] [transfer] op#3   Transfer failed
      ↳ Item One Battle After Another (2025): rclone copy failed: Failed to load config file "/home/samarcher/.config/rclone/rclone.conf": open /home/samarcher/.config/rclone/rclone.conf: permission denied
#083  2026-09-20 05:14:20.049217011 +0000 UTC  [INFO ] [transfer] op#3   Batch completed
      ↳ Verified: 0, Failed: 2
#084  2026-09-20 05:14:19.955186174 +0000 UTC  [INFO ] [transfer] op#3   Created migration operation #3 (2 items, 2 files, 14031484296 bytes, dryRun=false)
#085  2026-09-20 05:14:19.955815374 +0000 UTC  [INFO ] [tui     ] op#3   Transfer screen active for operation #3 (2 items)
#086  2026-09-20 05:14:19.95976711 +0000 UTC  [INFO ] [transfer] op#3   Executing batch of 2 items (total: 13.1 GB)
#087  2026-09-20 05:14:19.959777903 +0000 UTC  [INFO ] [transfer] op#3   Starting transfer for item 1/2: Jupiter Ascending (2015) (2.0 GB)
#088  2026-09-20 05:14:19.959861264 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/Jupiter Ascending (2015) -> gdrive:Movies/Jupiter Ascending (2015)
#089  2026-09-20 05:14:20.002656478 +0000 UTC  [ERROR] [rclone  ] -      rclone critical: Failed to load config file "/home/samarcher/.config/rclone/rclone.conf": open /home/samarcher/.config/rclone/rclone.conf: permission denied
#090  2026-09-20 05:14:20.004768093 +0000 UTC  [ERROR] [rclone  ] -      Copy failed with message (/mnt/nextcloud-hdd/movies/Jupiter Ascending (2015) -> gdrive:Movies/Jupiter Ascending (2015)): Failed to load config file "/home/samarcher/.config/rclone/rclone.conf": open /home/samarcher/.config/rclone/rclone.conf: permission denied (exit status 1)
#091  2026-09-20 05:14:20.005051421 +0000 UTC  [ERROR] [transfer] op#3   Transfer failed for item Jupiter Ascending (2015): rclone copy failed: Failed to load config file "/home/samarcher/.config/rclone/rclone.conf": open /home/samarcher/.config/rclone/rclone.conf: permission denied
#092  2026-09-20 05:14:20.005061479 +0000 UTC  [INFO ] [transfer] op#3   Starting transfer for item 2/2: One Battle After Another (2025) (11.1 GB)
#093  2026-09-20 05:14:20.005125356 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/One Battle After Another (2025) -> gdrive:Movies/One Battle After Another (2025)
#094  2026-09-20 05:14:20.044812502 +0000 UTC  [ERROR] [rclone  ] -      rclone critical: Failed to load config file "/home/samarcher/.config/rclone/rclone.conf": open /home/samarcher/.config/rclone/rclone.conf: permission denied
#095  2026-09-20 05:14:20.048720269 +0000 UTC  [ERROR] [rclone  ] -      Copy failed with message (/mnt/nextcloud-hdd/movies/One Battle After Another (2025) -> gdrive:Movies/One Battle After Another (2025)): Failed to load config file "/home/samarcher/.config/rclone/rclone.conf": open /home/samarcher/.config/rclone/rclone.conf: permission denied (exit status 1)
#096  2026-09-20 05:14:20.049206559 +0000 UTC  [ERROR] [transfer] op#3   Transfer failed for item One Battle After Another (2025): rclone copy failed: Failed to load config file "/home/samarcher/.config/rclone/rclone.conf": open /home/samarcher/.config/rclone/rclone.conf: permission denied
#097  2026-09-20 05:14:20.049215682 +0000 UTC  [INFO ] [transfer] op#3   Batch completed: 0 verified, 2 failed
#098  2026-09-20 05:14:31.135841066 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#099  2026-09-20 05:14:31.13585018 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#100  2026-09-20 05:14:51.50281871 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#101  2026-09-20 05:14:51.502838403 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#102  2026-09-20 05:14:51.570083748 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#103  2026-09-20 05:14:51.618963177 +0000 UTC  [ERROR] [rclone  ] -      failed to list rclone remotes: 2026/09/20 10:44:51 CRITICAL: Failed to load config file "/home/samarcher/.config/rclone/rclone.conf": open /home/samarcher/.config/rclone/rclone.conf: permission denied (exit status 1)
#104  2026-09-20 05:24:43.073718678 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#105  2026-09-20 05:24:43.073725983 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#106  2026-09-20 05:24:43.11435188 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#107  2026-09-20 05:24:43.1497569 +0000 UTC  [INFO ] [rclone  ] -      Found 1 configured remotes: gdrive
#108  2026-09-20 05:24:56.136146631 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#109  2026-09-20 05:24:56.136153437 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#110  2026-09-20 05:24:56.177427738 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#111  2026-09-20 05:24:56.177861082 +0000 UTC  [INFO ] [scanner ] -      Scanning source directory: /mnt/nextcloud-hdd/movies
#112  2026-09-20 05:24:56.177910491 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Cloudbackup
#113  2026-09-20 05:24:56.177961571 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Music
#114  2026-09-20 05:24:56.178061202 +0000 UTC  [INFO ] [scanner ] -      Completed scan of /mnt/nextcloud-hdd/movies: 9 media items found
#115  2026-09-20 05:24:56.178361963 +0000 UTC  [INFO ] [tui     ] -      Scan finished: 9 media items discovered
#116  2026-09-20 05:25:11.709688827 +0000 UTC  [INFO ] [transfer] op#4   Created migration operation #4 (4 items, 4 files, 21355827478 bytes, dryRun=false)
#117  2026-09-20 05:25:11.71091328 +0000 UTC  [INFO ] [tui     ] op#4   Transfer screen active for operation #4 (4 items)
#118  2026-09-20 05:25:11.711720729 +0000 UTC  [INFO ] [transfer] op#4   Executing batch of 4 items (total: 19.9 GB)
#119  2026-09-20 05:25:11.711733038 +0000 UTC  [INFO ] [transfer] op#4   Starting transfer for item 1/4: One Battle After Another (2025) (11.1 GB)
#120  2026-09-20 05:25:11.711908927 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/One Battle After Another (2025) -> gdrive:Movies/One Battle After Another (2025)
#121  2026-09-20 06:49:31.351620148 +0000 UTC  [INFO ] [rclone  ] -      Copy completed successfully: /mnt/nextcloud-hdd/movies/One Battle After Another (2025) -> gdrive:Movies/One Battle After Another (2025)
#122  2026-09-20 06:49:31.352262731 +0000 UTC  [INFO ] [transfer] op#4   Transfer finished for item One Battle After Another (2025), starting verification
#123  2026-09-20 06:49:31.352268838 +0000 UTC  [INFO ] [verifier] op#4   Starting verification for item #7 (One Battle After Another (2025))
#124  2026-09-20 06:49:31.352365555 +0000 UTC  [INFO ] [rclone  ] -      Check starting: /mnt/nextcloud-hdd/movies/One Battle After Another (2025) vs gdrive:Movies/One Battle After Another (2025) (oneWay=true)
#125  2026-09-20 06:52:53.719011601 +0000 UTC  [INFO ] [verifier] op#4   Item verified successfully
      ↳ Item: One Battle After Another (2025)
#126  2026-09-20 06:52:53.718270052 +0000 UTC  [INFO ] [rclone  ] -      Check verified: 1 matching files, 0 differences between /mnt/nextcloud-hdd/movies/One Battle After Another (2025) and gdrive:Movies/One Battle After Another (2025)
#127  2026-09-20 06:52:53.719163364 +0000 UTC  [INFO ] [verifier] op#4   Item verified successfully on Google Drive: One Battle After Another (2025)
#128  2026-09-20 06:52:53.719172231 +0000 UTC  [INFO ] [transfer] op#4   Item One Battle After Another (2025) verified successfully
#129  2026-09-20 06:52:53.719180565 +0000 UTC  [INFO ] [transfer] op#4   Starting transfer for item 2/4: The Hobbit An Unexpected Journey (2012) (3.1 GB)
#130  2026-09-20 06:52:53.719309315 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/The Hobbit An Unexpected Journey (2012) -> gdrive:Movies/The Hobbit An Unexpected Journey (2012)
#131  2026-09-20 07:16:55.705292758 +0000 UTC  [INFO ] [rclone  ] -      Copy completed successfully: /mnt/nextcloud-hdd/movies/The Hobbit An Unexpected Journey (2012) -> gdrive:Movies/The Hobbit An Unexpected Journey (2012)
#132  2026-09-20 07:16:55.708076046 +0000 UTC  [INFO ] [transfer] op#4   Transfer finished for item The Hobbit An Unexpected Journey (2012), starting verification
#133  2026-09-20 07:16:55.708082707 +0000 UTC  [INFO ] [verifier] op#4   Starting verification for item #8 (The Hobbit An Unexpected Journey (2012))
#134  2026-09-20 07:16:55.70818541 +0000 UTC  [INFO ] [rclone  ] -      Check starting: /mnt/nextcloud-hdd/movies/The Hobbit An Unexpected Journey (2012) vs gdrive:Movies/The Hobbit An Unexpected Journey (2012) (oneWay=true)
#135  2026-09-20 07:17:50.633591761 +0000 UTC  [INFO ] [verifier] op#4   Item verified successfully
      ↳ Item: The Hobbit An Unexpected Journey (2012)
#136  2026-09-20 07:17:50.630729555 +0000 UTC  [INFO ] [rclone  ] -      Check verified: 1 matching files, 0 differences between /mnt/nextcloud-hdd/movies/The Hobbit An Unexpected Journey (2012) and gdrive:Movies/The Hobbit An Unexpected Journey (2012)
#137  2026-09-20 07:17:50.634070967 +0000 UTC  [INFO ] [verifier] op#4   Item verified successfully on Google Drive: The Hobbit An Unexpected Journey (2012)
#138  2026-09-20 07:17:50.63407867 +0000 UTC  [INFO ] [transfer] op#4   Item The Hobbit An Unexpected Journey (2012) verified successfully
#139  2026-09-20 07:17:50.634085404 +0000 UTC  [INFO ] [transfer] op#4   Starting transfer for item 3/4: The Martian (2015) (3.3 GB)
#140  2026-09-20 07:17:50.634186054 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/The Martian (2015) -> gdrive:Movies/The Martian (2015)
#141  2026-09-20 07:42:56.039783411 +0000 UTC  [INFO ] [rclone  ] -      Copy completed successfully: /mnt/nextcloud-hdd/movies/The Martian (2015) -> gdrive:Movies/The Martian (2015)
#142  2026-09-20 07:42:56.042576464 +0000 UTC  [INFO ] [transfer] op#4   Transfer finished for item The Martian (2015), starting verification
#143  2026-09-20 07:42:56.042583188 +0000 UTC  [INFO ] [verifier] op#4   Starting verification for item #9 (The Martian (2015))
#144  2026-09-20 07:42:56.042687149 +0000 UTC  [INFO ] [rclone  ] -      Check starting: /mnt/nextcloud-hdd/movies/The Martian (2015) vs gdrive:Movies/The Martian (2015) (oneWay=true)
#145  2026-09-20 07:44:10.209665607 +0000 UTC  [INFO ] [verifier] op#4   Item verified successfully
      ↳ Item: The Martian (2015)
#146  2026-09-20 07:44:10.206921079 +0000 UTC  [INFO ] [rclone  ] -      Check verified: 1 matching files, 0 differences between /mnt/nextcloud-hdd/movies/The Martian (2015) and gdrive:Movies/The Martian (2015)
#147  2026-09-20 07:44:10.209760603 +0000 UTC  [INFO ] [verifier] op#4   Item verified successfully on Google Drive: The Martian (2015)
#148  2026-09-20 07:44:10.209764162 +0000 UTC  [INFO ] [transfer] op#4   Item The Martian (2015) verified successfully
#149  2026-09-20 07:44:10.20977058 +0000 UTC  [INFO ] [transfer] op#4   Starting transfer for item 4/4: The Pale Blue Eye (2022) (2.4 GB)
#150  2026-09-20 07:44:10.209832501 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/The Pale Blue Eye (2022) -> gdrive:Movies/The Pale Blue Eye (2022)
#151  2026-09-20 08:02:46.40149105 +0000 UTC  [INFO ] [rclone  ] -      Copy completed successfully: /mnt/nextcloud-hdd/movies/The Pale Blue Eye (2022) -> gdrive:Movies/The Pale Blue Eye (2022)
#152  2026-09-20 08:02:46.404428066 +0000 UTC  [INFO ] [transfer] op#4   Transfer finished for item The Pale Blue Eye (2022), starting verification
#153  2026-09-20 08:02:46.404439691 +0000 UTC  [INFO ] [verifier] op#4   Starting verification for item #10 (The Pale Blue Eye (2022))
#154  2026-09-20 08:02:46.404680033 +0000 UTC  [INFO ] [rclone  ] -      Check starting: /mnt/nextcloud-hdd/movies/The Pale Blue Eye (2022) vs gdrive:Movies/The Pale Blue Eye (2022) (oneWay=true)
#155  2026-09-20 08:03:44.457399695 +0000 UTC  [INFO ] [verifier] op#4   Item verified successfully
      ↳ Item: The Pale Blue Eye (2022)
#156  2026-09-20 08:03:44.457513107 +0000 UTC  [INFO ] [transfer] op#4   Batch completed
      ↳ Verified: 4, Failed: 0
#157  2026-09-20 08:03:44.454612421 +0000 UTC  [INFO ] [rclone  ] -      Check verified: 1 matching files, 0 differences between /mnt/nextcloud-hdd/movies/The Pale Blue Eye (2022) and gdrive:Movies/The Pale Blue Eye (2022)
#158  2026-09-20 08:03:44.457506129 +0000 UTC  [INFO ] [verifier] op#4   Item verified successfully on Google Drive: The Pale Blue Eye (2022)
#159  2026-09-20 08:03:44.457509867 +0000 UTC  [INFO ] [transfer] op#4   Item The Pale Blue Eye (2022) verified successfully
#160  2026-09-20 08:03:44.457512177 +0000 UTC  [INFO ] [transfer] op#4   Batch completed: 4 verified, 0 failed
#161  2026-09-20 11:04:30.225747723 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#162  2026-09-20 11:04:30.225754351 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#163  2026-09-20 11:04:30.267243416 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#164  2026-09-20 11:04:30.267700693 +0000 UTC  [INFO ] [scanner ] -      Scanning source directory: /mnt/nextcloud-hdd/movies
#165  2026-09-20 11:04:30.295594942 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Cloudbackup
#166  2026-09-20 11:04:30.318402606 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Music
#167  2026-09-20 11:04:30.328132935 +0000 UTC  [INFO ] [scanner ] -      Completed scan of /mnt/nextcloud-hdd/movies: 9 media items found
#168  2026-09-20 11:04:30.328160914 +0000 UTC  [INFO ] [tui     ] -      Scan finished: 9 media items discovered
#169  2026-09-26 08:10:42.022960384 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#170  2026-09-26 08:10:42.023180194 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#171  2026-09-26 08:10:42.070596463 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#172  2026-09-26 08:10:42.071823782 +0000 UTC  [INFO ] [scanner ] -      Scanning source directory: /mnt/nextcloud-hdd/movies
#173  2026-09-26 08:10:42.091811361 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Cloudbackup
#174  2026-09-26 08:10:42.091863049 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Music
#175  2026-09-26 08:10:42.112847972 +0000 UTC  [INFO ] [scanner ] -      Completed scan of /mnt/nextcloud-hdd/movies: 7 media items found
#176  2026-09-26 08:10:42.112869489 +0000 UTC  [INFO ] [tui     ] -      Scan finished: 7 media items discovered
#177  2026-09-26 08:10:58.869167645 +0000 UTC  [INFO ] [transfer] op#5   Created migration operation #5 (3 items, 3 files, 17790243068 bytes, dryRun=false)
#178  2026-09-26 08:10:58.870805191 +0000 UTC  [INFO ] [tui     ] op#5   Transfer screen active for operation #5 (3 items)
#179  2026-09-26 08:10:58.875020206 +0000 UTC  [INFO ] [transfer] op#5   Executing batch of 3 items (total: 16.6 GB)
#180  2026-09-26 08:10:58.87504352 +0000 UTC  [INFO ] [transfer] op#5   Starting transfer for item 1/3: Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988) (12.9 GB)
#181  2026-09-26 08:10:58.875368714 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988) -> gdrive:Movies/Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988)
#182  2026-09-26 10:18:36.38055032 +0000 UTC  [INFO ] [rclone  ] -      Copy completed successfully: /mnt/nextcloud-hdd/movies/Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988) -> gdrive:Movies/Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988)
#183  2026-09-26 10:18:36.384930629 +0000 UTC  [INFO ] [transfer] op#5   Transfer finished for item Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988), starting verification
#184  2026-09-26 10:18:36.384954719 +0000 UTC  [INFO ] [verifier] op#5   Starting verification for item #11 (Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988))
#185  2026-09-26 10:18:36.38526473 +0000 UTC  [INFO ] [rclone  ] -      Check starting: /mnt/nextcloud-hdd/movies/Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988) vs gdrive:Movies/Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988) (oneWay=true)
#186  2026-09-26 10:22:48.990583712 +0000 UTC  [INFO ] [verifier] op#5   Item verified successfully
      ↳ Item: Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988)
#187  2026-09-26 10:22:48.987731704 +0000 UTC  [INFO ] [rclone  ] -      Check verified: 1 matching files, 0 differences between /mnt/nextcloud-hdd/movies/Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988) and gdrive:Movies/Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988)
#188  2026-09-26 10:22:48.990693364 +0000 UTC  [INFO ] [verifier] op#5   Item verified successfully on Google Drive: Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988)
#189  2026-09-26 10:22:48.990698372 +0000 UTC  [INFO ] [transfer] op#5   Item Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988) verified successfully
#190  2026-09-26 10:22:48.99070571 +0000 UTC  [INFO ] [transfer] op#5   Starting transfer for item 2/3: Snatch (2000) (1.6 GB)
#191  2026-09-26 10:22:48.99077364 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/Snatch (2000) -> gdrive:Movies/Snatch (2000)
#192  2026-09-26 10:38:42.174178125 +0000 UTC  [INFO ] [rclone  ] -      Copy completed successfully: /mnt/nextcloud-hdd/movies/Snatch (2000) -> gdrive:Movies/Snatch (2000)
#193  2026-09-26 10:38:42.177222593 +0000 UTC  [INFO ] [transfer] op#5   Transfer finished for item Snatch (2000), starting verification
#194  2026-09-26 10:38:42.177247221 +0000 UTC  [INFO ] [verifier] op#5   Starting verification for item #12 (Snatch (2000))
#195  2026-09-26 10:38:42.177647578 +0000 UTC  [INFO ] [rclone  ] -      Check starting: /mnt/nextcloud-hdd/movies/Snatch (2000) vs gdrive:Movies/Snatch (2000) (oneWay=true)
#196  2026-09-26 10:38:56.950317605 +0000 UTC  [INFO ] [verifier] op#5   Item verified successfully
      ↳ Item: Snatch (2000)
#197  2026-09-26 10:38:56.950138378 +0000 UTC  [INFO ] [rclone  ] -      Check verified: 1 matching files, 0 differences between /mnt/nextcloud-hdd/movies/Snatch (2000) and gdrive:Movies/Snatch (2000)
#198  2026-09-26 10:38:56.950408342 +0000 UTC  [INFO ] [verifier] op#5   Item verified successfully on Google Drive: Snatch (2000)
#199  2026-09-26 10:38:56.950412513 +0000 UTC  [INFO ] [transfer] op#5   Item Snatch (2000) verified successfully
#200  2026-09-26 10:38:56.950421034 +0000 UTC  [INFO ] [transfer] op#5   Starting transfer for item 3/3: The Ministry of Ungentlemanly Warfare (2024) (2.0 GB)
#201  2026-09-26 10:38:56.950488441 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/The Ministry of Ungentlemanly Warfare (2024) -> gdrive:Movies/The Ministry of Ungentlemanly Warfare (2024)
#202  2026-09-26 10:59:22.031074384 +0000 UTC  [INFO ] [rclone  ] -      Copy completed successfully: /mnt/nextcloud-hdd/movies/The Ministry of Ungentlemanly Warfare (2024) -> gdrive:Movies/The Ministry of Ungentlemanly Warfare (2024)
#203  2026-09-26 10:59:22.033857909 +0000 UTC  [INFO ] [transfer] op#5   Transfer finished for item The Ministry of Ungentlemanly Warfare (2024), starting verification
#204  2026-09-26 10:59:22.033867162 +0000 UTC  [INFO ] [verifier] op#5   Starting verification for item #13 (The Ministry of Ungentlemanly Warfare (2024))
#205  2026-09-26 10:59:22.033966532 +0000 UTC  [INFO ] [rclone  ] -      Check starting: /mnt/nextcloud-hdd/movies/The Ministry of Ungentlemanly Warfare (2024) vs gdrive:Movies/The Ministry of Ungentlemanly Warfare (2024) (oneWay=true)
#206  2026-09-26 10:59:58.434479796 +0000 UTC  [INFO ] [verifier] op#5   Item verified successfully
      ↳ Item: The Ministry of Ungentlemanly Warfare (2024)
#207  2026-09-26 10:59:58.434588327 +0000 UTC  [INFO ] [transfer] op#5   Batch completed
      ↳ Verified: 3, Failed: 0
#208  2026-09-26 10:59:58.431725926 +0000 UTC  [INFO ] [rclone  ] -      Check verified: 1 matching files, 0 differences between /mnt/nextcloud-hdd/movies/The Ministry of Ungentlemanly Warfare (2024) and gdrive:Movies/The Ministry of Ungentlemanly Warfare (2024)
#209  2026-09-26 10:59:58.434580413 +0000 UTC  [INFO ] [verifier] op#5   Item verified successfully on Google Drive: The Ministry of Ungentlemanly Warfare (2024)
#210  2026-09-26 10:59:58.434585475 +0000 UTC  [INFO ] [transfer] op#5   Item The Ministry of Ungentlemanly Warfare (2024) verified successfully
#211  2026-09-26 10:59:58.434587775 +0000 UTC  [INFO ] [transfer] op#5   Batch completed: 3 verified, 0 failed
#212  2026-09-26 11:00:20.704405623 +0000 UTC  [INFO ] [deleter ] op#5   Processing delete request for 3 items
#213  2026-09-26 11:00:20.704418725 +0000 UTC  [INFO ] [safety  ] -      Accepted explicit confirmation token 'DELETE'
#214  2026-09-26 11:00:20.706460354 +0000 UTC  [ERROR] [safety  ] -      File size drifted on disk: /mnt/nextcloud-hdd/movies/Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988) (expected 13904119844, got 4096)
#215  2026-09-26 11:00:20.706499136 +0000 UTC  [ERROR] [deleter ] op#5   Drift check failed before deletion for item #11 (/mnt/nextcloud-hdd/movies/Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988)): local file was modified on disk after discovery: size changed from 13904119844 to 4096 bytes for /mnt/nextcloud-hdd/movies/Legend of the Galactic Heroes My Conquest Is the Sea of Stars (1988)
#216  2026-09-26 11:00:20.707237138 +0000 UTC  [ERROR] [safety  ] -      File size drifted on disk: /mnt/nextcloud-hdd/movies/Snatch (2000) (expected 1758358798, got 4096)
#217  2026-09-26 11:00:20.707265688 +0000 UTC  [ERROR] [deleter ] op#5   Drift check failed before deletion for item #12 (/mnt/nextcloud-hdd/movies/Snatch (2000)): local file was modified on disk after discovery: size changed from 1758358798 to 4096 bytes for /mnt/nextcloud-hdd/movies/Snatch (2000)
#218  2026-09-26 11:00:20.708168579 +0000 UTC  [ERROR] [safety  ] -      File size drifted on disk: /mnt/nextcloud-hdd/movies/The Ministry of Ungentlemanly Warfare (2024) (expected 2127764426, got 4096)
#219  2026-09-26 11:00:20.708196684 +0000 UTC  [ERROR] [deleter ] op#5   Drift check failed before deletion for item #13 (/mnt/nextcloud-hdd/movies/The Ministry of Ungentlemanly Warfare (2024)): local file was modified on disk after discovery: size changed from 2127764426 to 4096 bytes for /mnt/nextcloud-hdd/movies/The Ministry of Ungentlemanly Warfare (2024)
#220  2026-09-26 11:00:20.708208236 +0000 UTC  [INFO ] [deleter ] op#5   Deletion finished: 0 deleted (0 bytes freed), 3 failed
#221  2026-09-26 11:00:20.70822992 +0000 UTC  [INFO ] [tui     ] -      Deletion completed: 0 items deleted, 0 bytes freed
#222  2026-09-26 11:01:31.853106581 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#223  2026-09-26 11:01:31.853113683 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#224  2026-09-29 18:32:01.255656297 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#225  2026-09-29 18:32:01.256174209 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#226  2026-09-29 18:32:01.403609114 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#227  2026-09-29 18:32:01.404980835 +0000 UTC  [INFO ] [scanner ] -      Scanning source directory: /mnt/nextcloud-hdd/movies
#228  2026-09-29 18:32:01.405024936 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Cloudbackup
#229  2026-09-29 18:32:01.405046834 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Music
#230  2026-09-29 18:32:01.405066008 +0000 UTC  [INFO ] [scanner ] -      Completed scan of /mnt/nextcloud-hdd/movies: 6 media items found
#231  2026-09-29 18:32:01.405078343 +0000 UTC  [INFO ] [tui     ] -      Scan finished: 6 media items discovered
#232  2026-09-29 18:32:17.549954178 +0000 UTC  [INFO ] [transfer] op#6   Created migration operation #6 (1 items, 1 files, 19842416283 bytes, dryRun=false)
#233  2026-09-29 18:32:17.550607243 +0000 UTC  [INFO ] [tui     ] op#6   Transfer screen active for operation #6 (1 items)
#234  2026-09-29 18:32:17.551923781 +0000 UTC  [INFO ] [transfer] op#6   Executing batch of 1 items (total: 18.5 GB)
#235  2026-09-29 18:32:17.551936671 +0000 UTC  [INFO ] [transfer] op#6   Starting transfer for item 1/1: Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv (18.5 GB)
#236  2026-09-29 18:32:17.552494892 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv -> gdrive:Movies
#237  2026-09-29 18:33:00.062342944 +0000 UTC  [ERROR] [transfer] op#6   Transfer failed
      ↳ Item Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv: context canceled
#238  2026-09-29 18:33:00.062638328 +0000 UTC  [INFO ] [transfer] op#6   Batch completed
      ↳ Verified: 0, Failed: 1
#239  2026-09-29 18:33:00.062953877 +0000 UTC  [WARN ] [transfer] op#6   Operation interrupted by user
#240  2026-09-29 18:33:00.058180143 +0000 UTC  [INFO ] [tui     ] op#6   Transfer detached to background daemon (PID: 250317)
#241  2026-09-29 18:33:00.061699733 +0000 UTC  [WARN ] [rclone  ] -      Copy canceled by context: /mnt/nextcloud-hdd/movies/Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv -> gdrive:Movies
#242  2026-09-29 18:33:00.062610905 +0000 UTC  [ERROR] [transfer] op#6   Transfer failed for item Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv: context canceled
#243  2026-09-29 18:33:00.062637057 +0000 UTC  [INFO ] [transfer] op#6   Batch completed: 0 verified, 1 failed
#244  2026-09-29 18:33:00.063038928 +0000 UTC  [WARN ] [transfer] op#6   Operation interrupted by user
#245  2026-09-29 18:33:00.063165753 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#246  2026-09-29 18:33:00.063869463 +0000 UTC  [INFO ] [transfer] op#6   Executing batch of 1 items (total: 18.5 GB)
#247  2026-09-29 18:33:00.063873261 +0000 UTC  [INFO ] [transfer] op#6   Starting transfer for item 1/1: Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv (18.5 GB)
#248  2026-09-29 18:33:00.063941502 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv -> gdrive:Movies
#249  2026-09-29 21:36:09.566808214 +0000 UTC  [INFO ] [rclone  ] -      Copy completed successfully: /mnt/nextcloud-hdd/movies/Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv -> gdrive:Movies
#250  2026-09-29 21:36:09.575999201 +0000 UTC  [INFO ] [transfer] op#6   Transfer finished for item Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv, starting verification
#251  2026-09-29 21:36:09.576003501 +0000 UTC  [INFO ] [verifier] op#6   Starting verification for item #14 (Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv)
#252  2026-09-29 21:36:09.576075269 +0000 UTC  [INFO ] [rclone  ] -      Check starting: /mnt/nextcloud-hdd/movies/Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv vs gdrive:Movies/Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv (oneWay=true)
#253  2026-09-29 21:36:11.953797733 +0000 UTC  [ERROR] [verifier] op#6   Verification failed
      ↳ Item Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv: rclone check returned error: exit status 1
#254  2026-09-29 21:36:11.953954465 +0000 UTC  [INFO ] [transfer] op#6   Batch completed
      ↳ Verified: 0, Failed: 1
#255  2026-09-29 21:36:11.953341278 +0000 UTC  [ERROR] [rclone  ] -      rclone check returned error: exit status 1
#256  2026-09-29 21:36:11.953945276 +0000 UTC  [ERROR] [verifier] op#6   Verification failed for item Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv: rclone check returned error: exit status 1
#257  2026-09-29 21:36:11.953950777 +0000 UTC  [ERROR] [transfer] op#6   Verification failed for item Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv: rclone check returned error: exit status 1
#258  2026-09-29 21:36:11.953953112 +0000 UTC  [INFO ] [transfer] op#6   Batch completed: 0 verified, 1 failed
#259  2026-09-29 21:36:11.955000737 +0000 UTC  [INFO ] [daemon  ] op#6   Background operation #6 completed successfully
#260  2026-10-06 14:45:33.748182983 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#261  2026-10-06 14:45:33.748398052 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#262  2026-10-06 14:45:33.859078586 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#263  2026-10-06 14:45:33.860250511 +0000 UTC  [INFO ] [scanner ] -      Scanning source directory: /mnt/nextcloud-hdd/movies
#264  2026-10-06 14:45:33.871816959 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Cloudbackup
#265  2026-10-06 14:45:33.879798111 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Music
#266  2026-10-06 14:45:33.879825262 +0000 UTC  [INFO ] [scanner ] -      Completed scan of /mnt/nextcloud-hdd/movies: 6 media items found
#267  2026-10-06 14:45:33.879895977 +0000 UTC  [INFO ] [tui     ] -      Scan finished: 6 media items discovered
#268  2026-10-06 14:45:58.428063398 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#269  2026-10-06 14:45:58.428070927 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#270  2026-10-06 14:45:58.428086404 +0000 UTC  [INFO ] [scanner ] -      Scanning source directory: /mnt/nextcloud-hdd/movies
#271  2026-10-06 14:45:58.428121523 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Cloudbackup
#272  2026-10-06 14:45:58.428175452 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Music
#273  2026-10-06 14:45:58.428188074 +0000 UTC  [INFO ] [scanner ] -      Completed scan of /mnt/nextcloud-hdd/movies: 6 media items found
#274  2026-10-06 14:46:16.180447498 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#275  2026-10-06 14:46:16.180454823 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#276  2026-10-06 14:46:16.2199517 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#277  2026-10-06 14:46:16.220778537 +0000 UTC  [INFO ] [scanner ] -      Scanning source directory: /mnt/nextcloud-hdd/movies
#278  2026-10-06 14:46:16.22083329 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Cloudbackup
#279  2026-10-06 14:46:16.220883335 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Music
#280  2026-10-06 14:46:16.220894696 +0000 UTC  [INFO ] [scanner ] -      Completed scan of /mnt/nextcloud-hdd/movies: 6 media items found
#281  2026-10-06 14:46:16.221145107 +0000 UTC  [INFO ] [tui     ] -      Scan finished: 6 media items discovered
#282  2026-10-06 14:46:25.568290328 +0000 UTC  [INFO ] [transfer] op#7   Created migration operation #7 (2 items, 2 files, 27578809538 bytes, dryRun=false)
#283  2026-10-06 14:46:25.571032558 +0000 UTC  [INFO ] [tui     ] op#7   Transfer screen active for operation #7 (2 items)
#284  2026-10-06 14:46:25.574020055 +0000 UTC  [INFO ] [transfer] op#7   Executing batch of 2 items (total: 25.7 GB)
#285  2026-10-06 14:46:25.574028636 +0000 UTC  [INFO ] [transfer] op#7   Starting transfer for item 1/2: Incendies (2010) (7.2 GB)
#286  2026-10-06 14:46:25.574159172 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/Incendies (2010) -> gdrive:Movies/Incendies (2010)
#287  2026-10-06 15:55:46.901712514 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#288  2026-10-06 15:55:46.901720365 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#289  2026-10-06 15:55:46.944174087 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#290  2026-10-06 15:55:46.944595016 +0000 UTC  [INFO ] [scanner ] -      Scanning source directory: /mnt/nextcloud-hdd/movies
#291  2026-10-06 15:55:46.94464391 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Cloudbackup
#292  2026-10-06 15:55:46.9446861 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Music
#293  2026-10-06 15:55:46.944694898 +0000 UTC  [INFO ] [scanner ] -      Completed scan of /mnt/nextcloud-hdd/movies: 6 media items found
#294  2026-10-06 15:55:46.945012103 +0000 UTC  [INFO ] [tui     ] -      Scan finished: 6 media items discovered
#295  2026-10-06 15:55:54.702317715 +0000 UTC  [INFO ] [transfer] op#8   Created migration operation #8 (2 items, 2 files, 27578809538 bytes, dryRun=false)
#296  2026-10-06 15:55:54.702705459 +0000 UTC  [INFO ] [tui     ] op#8   Transfer screen active for operation #8 (2 items)
#297  2026-10-06 15:55:54.70318916 +0000 UTC  [INFO ] [transfer] op#8   Executing batch of 2 items (total: 25.7 GB)
#298  2026-10-06 15:55:54.703195595 +0000 UTC  [INFO ] [transfer] op#8   Starting transfer for item 1/2: Incendies (2010) (7.2 GB)
#299  2026-10-06 15:55:54.703277063 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/Incendies (2010) -> gdrive:Movies/Incendies (2010)
#300  2026-10-06 15:59:03.829386386 +0000 UTC  [ERROR] [transfer] op#8   Transfer failed
      ↳ Item Incendies (2010): context canceled
#301  2026-10-06 15:59:03.829637893 +0000 UTC  [WARN ] [transfer] op#8   Operation interrupted by user
#302  2026-10-06 15:59:03.826388362 +0000 UTC  [INFO ] [tui     ] op#8   Transfer detached to background daemon (PID: 355199)
#303  2026-10-06 15:59:03.829152792 +0000 UTC  [WARN ] [rclone  ] -      Copy canceled by context: /mnt/nextcloud-hdd/movies/Incendies (2010) -> gdrive:Movies/Incendies (2010)
#304  2026-10-06 15:59:03.82956548 +0000 UTC  [ERROR] [transfer] op#8   Transfer failed for item Incendies (2010): context canceled
#305  2026-10-06 15:59:03.829776637 +0000 UTC  [WARN ] [transfer] op#8   Operation interrupted by user
#306  2026-10-06 15:59:03.83015429 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#307  2026-10-06 15:59:03.83068807 +0000 UTC  [INFO ] [transfer] op#8   Executing batch of 2 items (total: 25.7 GB)
#308  2026-10-06 15:59:03.830694002 +0000 UTC  [INFO ] [transfer] op#8   Starting transfer for item 1/2: Incendies (2010) (7.2 GB)
#309  2026-10-06 15:59:03.830756252 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/Incendies (2010) -> gdrive:Movies/Incendies (2010)
#310  2026-10-06 15:59:21.861997376 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#311  2026-10-06 15:59:21.862002504 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#312  2026-10-06 17:11:00.438542063 +0000 UTC  [INFO ] [rclone  ] -      Copy completed successfully: /mnt/nextcloud-hdd/movies/Incendies (2010) -> gdrive:Movies/Incendies (2010)
#313  2026-10-06 17:11:00.441880537 +0000 UTC  [INFO ] [transfer] op#8   Transfer finished for item Incendies (2010), starting verification
#314  2026-10-06 17:11:00.44188641 +0000 UTC  [INFO ] [verifier] op#8   Starting verification for item #17 (Incendies (2010))
#315  2026-10-06 17:11:00.441953999 +0000 UTC  [INFO ] [rclone  ] -      Check starting: /mnt/nextcloud-hdd/movies/Incendies (2010) vs gdrive:Movies/Incendies (2010) (oneWay=true)
#316  2026-10-06 17:13:02.915214629 +0000 UTC  [INFO ] [verifier] op#8   Item verified successfully
      ↳ Item: Incendies (2010)
#317  2026-10-06 17:13:02.91247684 +0000 UTC  [INFO ] [rclone  ] -      Check verified: 1 matching files, 0 differences between /mnt/nextcloud-hdd/movies/Incendies (2010) and gdrive:Movies/Incendies (2010)
#318  2026-10-06 17:13:02.915317776 +0000 UTC  [INFO ] [verifier] op#8   Item verified successfully on Google Drive: Incendies (2010)
#319  2026-10-06 17:13:02.915322429 +0000 UTC  [INFO ] [transfer] op#8   Item Incendies (2010) verified successfully
#320  2026-10-06 17:13:02.915329698 +0000 UTC  [INFO ] [transfer] op#8   Starting transfer for item 2/2: Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv (18.5 GB)
#321  2026-10-06 17:13:02.915395388 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv -> gdrive:Movies
#322  2026-10-06 17:13:04.519018281 +0000 UTC  [INFO ] [rclone  ] -      Copy completed successfully: /mnt/nextcloud-hdd/movies/Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv -> gdrive:Movies
#323  2026-10-06 17:13:04.519204192 +0000 UTC  [INFO ] [transfer] op#8   Transfer finished for item Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv, starting verification
#324  2026-10-06 17:13:04.519209984 +0000 UTC  [INFO ] [verifier] op#8   Starting verification for item #18 (Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv)
#325  2026-10-06 17:13:04.519298807 +0000 UTC  [INFO ] [rclone  ] -      Check starting: /mnt/nextcloud-hdd/movies/Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv vs gdrive:Movies/Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv (oneWay=true)
#326  2026-10-06 17:13:07.237914089 +0000 UTC  [ERROR] [verifier] op#8   Verification failed
      ↳ Item Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv: rclone check returned error: exit status 1
#327  2026-10-06 17:13:07.238220367 +0000 UTC  [INFO ] [transfer] op#8   Batch completed
      ↳ Verified: 1, Failed: 1
#328  2026-10-06 17:13:07.23760027 +0000 UTC  [ERROR] [rclone  ] -      rclone check returned error: exit status 1
#329  2026-10-06 17:13:07.238204117 +0000 UTC  [ERROR] [verifier] op#8   Verification failed for item Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv: rclone check returned error: exit status 1
#330  2026-10-06 17:13:07.238214088 +0000 UTC  [ERROR] [transfer] op#8   Verification failed for item Legend of the Galactic Heroes - Overture to a New War (1993) (BD 1080p HEVC FLAC) [D8D5A971] [P9].mkv: rclone check returned error: exit status 1
#331  2026-10-06 17:13:07.238218331 +0000 UTC  [INFO ] [transfer] op#8   Batch completed: 1 verified, 1 failed
#332  2026-10-06 17:13:07.239746446 +0000 UTC  [INFO ] [daemon  ] op#8   Background operation #8 completed successfully
#333  2026-10-06 17:59:06.596128489 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#334  2026-10-06 17:59:06.596135747 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#335  2026-11-17 10:44:28.331488468 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#336  2026-11-17 10:44:28.331500149 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#337  2026-11-17 10:44:28.485518237 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#338  2026-11-17 10:44:28.487776107 +0000 UTC  [INFO ] [scanner ] -      Scanning source directory: /mnt/nextcloud-hdd/movies
#339  2026-11-17 10:44:28.508688835 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Cloudbackup
#340  2026-11-17 10:44:28.508701465 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Music
#341  2026-11-17 10:44:28.50872604 +0000 UTC  [INFO ] [scanner ] -      Completed scan of /mnt/nextcloud-hdd/movies: 1 media items found
#342  2026-11-17 10:44:28.508744634 +0000 UTC  [INFO ] [tui     ] -      Scan finished: 1 media items discovered
#343  2026-12-01 05:27:10.518364919 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#344  2026-12-01 05:27:10.518379604 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#345  2026-12-01 05:27:10.673061888 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#346  2026-12-01 05:27:10.674710252 +0000 UTC  [INFO ] [scanner ] -      Scanning source directory: /mnt/nextcloud-hdd/movies
#347  2026-12-01 05:27:10.694166636 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Cloudbackup
#348  2026-12-01 05:27:10.694171193 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Music
#349  2026-12-01 05:27:10.72663507 +0000 UTC  [INFO ] [scanner ] -      Completed scan of /mnt/nextcloud-hdd/movies: 3 media items found
#350  2026-12-01 05:27:10.72666821 +0000 UTC  [INFO ] [tui     ] -      Scan finished: 3 media items discovered
#351  2026-12-01 05:27:21.847410408 +0000 UTC  [INFO ] [transfer] op#9   Created migration operation #9 (1 items, 1 files, 3976321027 bytes, dryRun=false)
#352  2026-12-01 05:27:21.848384501 +0000 UTC  [INFO ] [tui     ] op#9   Transfer screen active for operation #9 (1 items)
#353  2026-12-01 05:27:21.854535957 +0000 UTC  [INFO ] [transfer] op#9   Executing batch of 1 items (total: 3.7 GB)
#354  2026-12-01 05:27:21.854542008 +0000 UTC  [INFO ] [transfer] op#9   Starting transfer for item 1/1: The Wailing (2016) (3.7 GB)
#355  2026-12-01 05:27:21.854656238 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/The Wailing (2016) -> gdrive:Movies/The Wailing (2016)
#356  2026-12-01 05:41:10.225727673 +0000 UTC  [INFO ] [rclone  ] -      Copy completed successfully: /mnt/nextcloud-hdd/movies/The Wailing (2016) -> gdrive:Movies/The Wailing (2016)
#357  2026-12-01 05:41:10.227227349 +0000 UTC  [INFO ] [transfer] op#9   Transfer finished for item The Wailing (2016), starting verification
#358  2026-12-01 05:41:10.227245071 +0000 UTC  [INFO ] [verifier] op#9   Starting verification for item #19 (The Wailing (2016))
#359  2026-12-01 05:41:10.227461629 +0000 UTC  [INFO ] [rclone  ] -      Check starting: /mnt/nextcloud-hdd/movies/The Wailing (2016) vs gdrive:Movies/The Wailing (2016) (oneWay=true)
#360  2026-12-01 05:41:57.919704359 +0000 UTC  [INFO ] [rclone  ] -      Check verified: 1 matching files, 0 differences between /mnt/nextcloud-hdd/movies/The Wailing (2016) and gdrive:Movies/The Wailing (2016)
#361  2026-12-01 05:41:57.920151201 +0000 UTC  [INFO ] [verifier] op#9   Item verified successfully
      ↳ Item: The Wailing (2016)
#362  2026-12-01 05:41:57.920489854 +0000 UTC  [INFO ] [transfer] op#9   Batch completed
      ↳ Verified: 1, Failed: 0
#363  2026-12-01 05:41:57.92048162 +0000 UTC  [INFO ] [verifier] op#9   Item verified successfully on Google Drive: The Wailing (2016)
#364  2026-12-01 05:41:57.920486119 +0000 UTC  [INFO ] [transfer] op#9   Item The Wailing (2016) verified successfully
#365  2026-12-01 05:41:57.92048919 +0000 UTC  [INFO ] [transfer] op#9   Batch completed: 1 verified, 0 failed
#366  2026-12-01 06:16:11.314570167 +0000 UTC  [INFO ] [deleter ] op#9   Processing delete request for 1 items
#367  2026-12-01 06:16:11.314574214 +0000 UTC  [INFO ] [safety  ] -      Accepted explicit confirmation token 'DELETE'
#368  2026-12-01 06:16:11.314966245 +0000 UTC  [ERROR] [safety  ] -      File size drifted on disk: /mnt/nextcloud-hdd/movies/The Wailing (2016) (expected 3976321027, got 4096)
#369  2026-12-01 06:16:11.314983751 +0000 UTC  [ERROR] [deleter ] op#9   Drift check failed before deletion for item #19 (/mnt/nextcloud-hdd/movies/The Wailing (2016)): local file was modified on disk after discovery: size changed from 3976321027 to 4096 bytes for /mnt/nextcloud-hdd/movies/The Wailing (2016)
#370  2026-12-01 06:16:11.314986964 +0000 UTC  [INFO ] [deleter ] op#9   Deletion finished: 0 deleted (0 bytes freed), 1 failed
#371  2026-12-01 06:16:11.315013606 +0000 UTC  [INFO ] [tui     ] -      Deletion completed: 0 items deleted, 0 bytes freed
#372  2026-12-02 11:12:52.414581097 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#373  2026-12-02 11:12:52.414592881 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#374  2026-12-02 11:12:52.831478396 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#375  2026-12-02 11:12:52.833471129 +0000 UTC  [INFO ] [scanner ] -      Scanning source directory: /mnt/nextcloud-hdd/movies
#376  2026-12-02 11:12:53.213114721 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Cloudbackup
#377  2026-12-02 11:12:53.213119411 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Music
#378  2026-12-02 11:12:53.213156669 +0000 UTC  [INFO ] [scanner ] -      Completed scan of /mnt/nextcloud-hdd/movies: 1 media items found
#379  2026-12-02 11:12:53.21318072 +0000 UTC  [INFO ] [tui     ] -      Scan finished: 1 media items discovered
#380  2026-12-02 13:09:53.606143978 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#381  2026-12-02 13:09:53.606154453 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#382  2026-12-02 13:09:53.728779441 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#383  2026-12-02 13:09:53.729790598 +0000 UTC  [INFO ] [scanner ] -      Scanning source directory: /mnt/nextcloud-hdd/movies
#384  2026-12-02 13:09:53.729855091 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Cloudbackup
#385  2026-12-02 13:09:53.729857167 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Music
#386  2026-12-02 13:09:53.729922028 +0000 UTC  [INFO ] [scanner ] -      Completed scan of /mnt/nextcloud-hdd/movies: 2 media items found
#387  2026-12-02 13:09:53.73027962 +0000 UTC  [INFO ] [tui     ] -      Scan finished: 2 media items discovered
#388  2026-12-02 13:10:00.155283351 +0000 UTC  [INFO ] [transfer] op#10  Created migration operation #10 (1 items, 2 files, 43151545408 bytes, dryRun=false)
#389  2026-12-02 13:10:00.155975072 +0000 UTC  [INFO ] [tui     ] op#10  Transfer screen active for operation #10 (1 items)
#390  2026-12-02 13:10:00.15773206 +0000 UTC  [INFO ] [transfer] op#10  Executing batch of 1 items (total: 40.2 GB)
#391  2026-12-02 13:10:00.157740446 +0000 UTC  [INFO ] [transfer] op#10  Starting transfer for item 1/1: Project.Hail.Mary.2026.1080p.BluRay.Remux.MULTi.TrueHD.Atmos.H264-BTM (40.2 GB)
#392  2026-12-02 13:10:00.157823838 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/Project.Hail.Mary.2026.1080p.BluRay.Remux.MULTi.TrueHD.Atmos.H264-BTM -> gdrive:Movies/Project.Hail.Mary.2026.1080p.BluRay.Remux.MULTi.TrueHD.Atmos.H264-BTM
#393  2026-12-02 17:12:45.411197252 +0000 UTC  [INFO ] [rclone  ] -      Copy completed successfully: /mnt/nextcloud-hdd/movies/Project.Hail.Mary.2026.1080p.BluRay.Remux.MULTi.TrueHD.Atmos.H264-BTM -> gdrive:Movies/Project.Hail.Mary.2026.1080p.BluRay.Remux.MULTi.TrueHD.Atmos.H264-BTM
#394  2026-12-02 17:12:45.421776484 +0000 UTC  [INFO ] [transfer] op#10  Transfer finished for item Project.Hail.Mary.2026.1080p.BluRay.Remux.MULTi.TrueHD.Atmos.H264-BTM, starting verification
#395  2026-12-02 17:12:45.421792398 +0000 UTC  [INFO ] [verifier] op#10  Starting verification for item #20 (Project.Hail.Mary.2026.1080p.BluRay.Remux.MULTi.TrueHD.Atmos.H264-BTM)
#396  2026-12-02 17:12:45.426259223 +0000 UTC  [INFO ] [rclone  ] -      Check starting: /mnt/nextcloud-hdd/movies/Project.Hail.Mary.2026.1080p.BluRay.Remux.MULTi.TrueHD.Atmos.H264-BTM vs gdrive:Movies/Project.Hail.Mary.2026.1080p.BluRay.Remux.MULTi.TrueHD.Atmos.H264-BTM (oneWay=true)
#397  2026-12-06 12:11:28.483364099 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#398  2026-12-06 12:11:28.48337282 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#399  2026-12-06 12:11:28.615953244 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#400  2026-12-06 12:11:28.61755766 +0000 UTC  [INFO ] [scanner ] -      Scanning source directory: /mnt/nextcloud-hdd/movies
#401  2026-12-06 12:11:28.61759771 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Cloudbackup
#402  2026-12-06 12:11:28.617600044 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Music
#403  2026-12-06 12:11:28.617653385 +0000 UTC  [INFO ] [scanner ] -      Completed scan of /mnt/nextcloud-hdd/movies: 3 media items found
#404  2026-12-06 12:11:28.617666338 +0000 UTC  [INFO ] [tui     ] -      Scan finished: 3 media items discovered
#405  2026-12-06 12:11:43.231734135 +0000 UTC  [INFO ] [transfer] op#11  Created migration operation #11 (2 items, 2 files, 16279717290 bytes, dryRun=false)
#406  2026-12-06 12:11:43.232731244 +0000 UTC  [INFO ] [tui     ] op#11  Transfer screen active for operation #11 (2 items)
#407  2026-12-06 12:11:43.234500317 +0000 UTC  [INFO ] [transfer] op#11  Executing batch of 2 items (total: 15.2 GB)
#408  2026-12-06 12:11:43.234509925 +0000 UTC  [INFO ] [transfer] op#11  Starting transfer for item 1/2: Skyfall (2012) (8.9 GB)
#409  2026-12-06 12:11:43.234634359 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/Skyfall (2012) -> gdrive:Movies/Skyfall (2012)
#410  2026-12-06 12:38:20.351840655 +0000 UTC  [INFO ] [rclone  ] -      Copy completed successfully: /mnt/nextcloud-hdd/movies/Skyfall (2012) -> gdrive:Movies/Skyfall (2012)
#411  2026-12-06 12:38:20.354974971 +0000 UTC  [INFO ] [transfer] op#11  Transfer finished for item Skyfall (2012), starting verification
#412  2026-12-06 12:38:20.354989819 +0000 UTC  [INFO ] [verifier] op#11  Starting verification for item #21 (Skyfall (2012))
#413  2026-12-06 12:38:20.355296098 +0000 UTC  [INFO ] [rclone  ] -      Check starting: /mnt/nextcloud-hdd/movies/Skyfall (2012) vs gdrive:Movies/Skyfall (2012) (oneWay=true)
#414  2026-12-06 12:40:40.091401049 +0000 UTC  [INFO ] [verifier] op#11  Item verified successfully
      ↳ Item: Skyfall (2012)
#415  2026-12-06 12:40:40.088274363 +0000 UTC  [INFO ] [rclone  ] -      Check verified: 1 matching files, 0 differences between /mnt/nextcloud-hdd/movies/Skyfall (2012) and gdrive:Movies/Skyfall (2012)
#416  2026-12-06 12:40:40.091634911 +0000 UTC  [INFO ] [verifier] op#11  Item verified successfully on Google Drive: Skyfall (2012)
#417  2026-12-06 12:40:40.091644083 +0000 UTC  [INFO ] [transfer] op#11  Item Skyfall (2012) verified successfully
#418  2026-12-06 12:40:40.091654579 +0000 UTC  [INFO ] [transfer] op#11  Starting transfer for item 2/2: Tower Heist (2011) (6.2 GB)
#419  2026-12-06 12:40:40.09183169 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/Tower Heist (2011) -> gdrive:Movies/Tower Heist (2011)
#420  2026-12-06 12:59:10.224415499 +0000 UTC  [INFO ] [rclone  ] -      Copy completed successfully: /mnt/nextcloud-hdd/movies/Tower Heist (2011) -> gdrive:Movies/Tower Heist (2011)
#421  2026-12-06 12:59:10.227150677 +0000 UTC  [INFO ] [transfer] op#11  Transfer finished for item Tower Heist (2011), starting verification
#422  2026-12-06 12:59:10.227158332 +0000 UTC  [INFO ] [verifier] op#11  Starting verification for item #22 (Tower Heist (2011))
#423  2026-12-06 12:59:10.227294939 +0000 UTC  [INFO ] [rclone  ] -      Check starting: /mnt/nextcloud-hdd/movies/Tower Heist (2011) vs gdrive:Movies/Tower Heist (2011) (oneWay=true)
#424  2026-12-06 13:01:00.216099323 +0000 UTC  [INFO ] [verifier] op#11  Item verified successfully
      ↳ Item: Tower Heist (2011)
#425  2026-12-06 13:01:00.216209893 +0000 UTC  [INFO ] [transfer] op#11  Batch completed
      ↳ Verified: 2, Failed: 0
#426  2026-12-06 13:01:00.215557367 +0000 UTC  [INFO ] [rclone  ] -      Check verified: 1 matching files, 0 differences between /mnt/nextcloud-hdd/movies/Tower Heist (2011) and gdrive:Movies/Tower Heist (2011)
#427  2026-12-06 13:01:00.216201641 +0000 UTC  [INFO ] [verifier] op#11  Item verified successfully on Google Drive: Tower Heist (2011)
#428  2026-12-06 13:01:00.216206173 +0000 UTC  [INFO ] [transfer] op#11  Item Tower Heist (2011) verified successfully
#429  2026-12-06 13:01:00.216209209 +0000 UTC  [INFO ] [transfer] op#11  Batch completed: 2 verified, 0 failed
#430  2026-12-06 15:15:47.863967583 +0000 UTC  [INFO ] [deleter ] op#11  Processing delete request for 2 items
#431  2026-12-06 15:15:47.863981194 +0000 UTC  [INFO ] [safety  ] -      Accepted explicit confirmation token 'DELETE'
#432  2026-12-06 15:15:47.864842981 +0000 UTC  [ERROR] [safety  ] -      File size drifted on disk: /mnt/nextcloud-hdd/movies/Skyfall (2012) (expected 9608556358, got 4096)
#433  2026-12-06 15:15:47.864927697 +0000 UTC  [ERROR] [deleter ] op#11  Drift check failed before deletion for item #21 (/mnt/nextcloud-hdd/movies/Skyfall (2012)): local file was modified on disk after discovery: size changed from 9608556358 to 4096 bytes for /mnt/nextcloud-hdd/movies/Skyfall (2012)
#434  2026-12-06 15:15:47.865293966 +0000 UTC  [ERROR] [safety  ] -      File size drifted on disk: /mnt/nextcloud-hdd/movies/Tower Heist (2011) (expected 6671160932, got 4096)
#435  2026-12-06 15:15:47.865312855 +0000 UTC  [ERROR] [deleter ] op#11  Drift check failed before deletion for item #22 (/mnt/nextcloud-hdd/movies/Tower Heist (2011)): local file was modified on disk after discovery: size changed from 6671160932 to 4096 bytes for /mnt/nextcloud-hdd/movies/Tower Heist (2011)
#436  2026-12-06 15:15:47.865319049 +0000 UTC  [INFO ] [deleter ] op#11  Deletion finished: 0 deleted (0 bytes freed), 2 failed
#437  2026-12-06 15:15:47.865337346 +0000 UTC  [INFO ] [tui     ] -      Deletion completed: 0 items deleted, 0 bytes freed
#438  2026-12-12 02:39:52.583805233 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#439  2026-12-12 02:39:52.583812562 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#440  2026-12-12 02:39:52.716583982 +0000 UTC  [INFO ] [rclone  ] -      Discovered rclone binary: rclone (rclone v1.74.4)
#441  2026-12-12 02:39:52.717722043 +0000 UTC  [INFO ] [scanner ] -      Scanning source directory: /mnt/nextcloud-hdd/movies
#442  2026-12-12 02:39:52.717770472 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Cloudbackup
#443  2026-12-12 02:39:52.717782454 +0000 UTC  [DEBUG] [scanner ] -      Skipping ignored directory: Music
#444  2026-12-12 02:39:52.717854079 +0000 UTC  [INFO ] [scanner ] -      Completed scan of /mnt/nextcloud-hdd/movies: 5 media items found
#445  2026-12-12 02:39:52.717867995 +0000 UTC  [INFO ] [tui     ] -      Scan finished: 5 media items discovered
#446  2026-12-12 02:40:04.200635313 +0000 UTC  [INFO ] [transfer] op#12  Created migration operation #12 (4 items, 6 files, 25867132712 bytes, dryRun=false)
#447  2026-12-12 02:40:04.201384671 +0000 UTC  [INFO ] [tui     ] op#12  Transfer screen active for operation #12 (4 items)
#448  2026-12-12 02:40:04.205105914 +0000 UTC  [INFO ] [transfer] op#12  Executing batch of 4 items (total: 24.1 GB)
#449  2026-12-12 02:40:04.205113371 +0000 UTC  [INFO ] [transfer] op#12  Starting transfer for item 1/4: Drishyam 3 The Conclusion (2026) (UHD WEBRip 1080p AV1 SDR EAC3) HINDI [OEP][58106477].mkv (5.9 GB)
#450  2026-12-12 02:40:04.205283748 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/Drishyam 3 The Conclusion (2026) (UHD WEBRip 1080p AV1 SDR EAC3) HINDI [OEP][58106477].mkv -> gdrive:Movies
#451  2026-12-12 02:42:24.454588483 +0000 UTC  [INFO ] [rclone  ] -      Copy completed successfully: /mnt/nextcloud-hdd/movies/Drishyam 3 The Conclusion (2026) (UHD WEBRip 1080p AV1 SDR EAC3) HINDI [OEP][58106477].mkv -> gdrive:Movies
#452  2026-12-12 02:42:24.457474137 +0000 UTC  [INFO ] [transfer] op#12  Transfer finished for item Drishyam 3 The Conclusion (2026) (UHD WEBRip 1080p AV1 SDR EAC3) HINDI [OEP][58106477].mkv, starting verification
#453  2026-12-12 02:42:24.457485129 +0000 UTC  [INFO ] [verifier] op#12  Starting verification for item #23 (Drishyam 3 The Conclusion (2026) (UHD WEBRip 1080p AV1 SDR EAC3) HINDI [OEP][58106477].mkv)
#454  2026-12-12 02:42:24.45766928 +0000 UTC  [INFO ] [rclone  ] -      Check starting: /mnt/nextcloud-hdd/movies/Drishyam 3 The Conclusion (2026) (UHD WEBRip 1080p AV1 SDR EAC3) HINDI [OEP][58106477].mkv vs gdrive:Movies/Drishyam 3 The Conclusion (2026) (UHD WEBRip 1080p AV1 SDR EAC3) HINDI [OEP][58106477].mkv (oneWay=true)
#455  2026-12-12 02:42:26.848448297 +0000 UTC  [ERROR] [verifier] op#12  Verification failed
      ↳ Item Drishyam 3 The Conclusion (2026) (UHD WEBRip 1080p AV1 SDR EAC3) HINDI [OEP][58106477].mkv: rclone check returned error: exit status 1
#456  2026-12-12 02:42:26.84822968 +0000 UTC  [ERROR] [rclone  ] -      rclone check returned error: exit status 1
#457  2026-12-12 02:42:26.848563512 +0000 UTC  [ERROR] [verifier] op#12  Verification failed for item Drishyam 3 The Conclusion (2026) (UHD WEBRip 1080p AV1 SDR EAC3) HINDI [OEP][58106477].mkv: rclone check returned error: exit status 1
#458  2026-12-12 02:42:26.84856685 +0000 UTC  [ERROR] [transfer] op#12  Verification failed for item Drishyam 3 The Conclusion (2026) (UHD WEBRip 1080p AV1 SDR EAC3) HINDI [OEP][58106477].mkv: rclone check returned error: exit status 1
#459  2026-12-12 02:42:26.848574036 +0000 UTC  [INFO ] [transfer] op#12  Starting transfer for item 2/4: Skyfall (2012) (8.9 GB)
#460  2026-12-12 02:42:26.848644045 +0000 UTC  [INFO ] [rclone  ] -      Copy starting: /mnt/nextcloud-hdd/movies/Skyfall (2012) -> gdrive:Movies/Skyfall (2012)
#461  2026-12-12 02:42:28.789259796 +0000 UTC  [INFO ] [rclone  ] -      Copy completed successfully: /mnt/nextcloud-hdd/movies/Skyfall (2012) -> gdrive:Movies/Skyfall (2012)
#462  2026-12-12 02:42:28.792644367 +0000 UTC  [INFO ] [transfer] op#12  Transfer finished for item Skyfall (2012), starting verification
#463  2026-12-12 02:42:28.792657767 +0000 UTC  [INFO ] [verifier] op#12  Starting verification for item #24 (Skyfall (2012))
#464  2026-12-12 02:42:28.792800265 +0000 UTC  [INFO ] [rclone  ] -      Check starting: /mnt/nextcloud-hdd/movies/Skyfall (2012) vs gdrive:Movies/Skyfall (2012) (oneWay=true)
#465  2026-12-22 05:23:45.045479168 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#466  2026-12-22 05:23:45.045485407 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
#467  2026-12-22 05:23:45.051571124 +0000 UTC  [INFO ] [cli     ] -      GMOVE v1.0.6 started (source: /mnt/nextcloud-hdd/movies, remote: gdrive:Movies, dryRun: false)
#468  2026-12-22 05:23:45.051578151 +0000 UTC  [INFO ] [safety  ] -      Safety validator active for source: /mnt/nextcloud-hdd/movies
```
