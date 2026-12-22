export type ViewMode =
  | 'selection'
  | 'libraries'
  | 'plan'
  | 'transferring'
  | 'delete_confirm'
  | 'finished';

export interface Library {
  name: string;
  source: string;
  remote: string;
  remote_path: string;
  is_default: boolean;
}

export type SortKey = 'name' | 'size' | 'date';

export interface MediaItem {
  name: string;
  is_directory: boolean;
  relative_path: string;
  source_abs_path: string;
  size_bytes: number;
  file_count: number;
  mtime_epoch: number;
  hardlinks: number;
}

export interface DiskSpace {
  total_bytes: number;
  free_bytes: number;
  used_bytes: number;
}

export interface Operation {
  id: number;
  status: string;
  source: string;
  destination: string;
  total_items: number;
  total_files: number;
  total_bytes: number;
  dry_run: boolean;
}

export interface TransferItem {
  id: number;
  operation_id: number;
  name: string;
  is_directory: boolean;
  relative_path: string;
  source_abs_path: string;
  size_bytes: number;
  status: string;
  verification_status: string;
  error?: string;
}

export interface InProgressFile {
  name?: string;
  bytes: number;
  size?: number;
  percentage?: number;
  speed?: number;
  eta?: number;
}

export interface TransferStats {
  bytes?: number;
  totalBytes?: number;
  speed: number;
  eta?: number | null;
  transfers?: number;
  totalTransfers?: number;
  errors?: number;
  transferring?: InProgressFile[];
}

export interface FailedDeletion {
  relative_path: string;
  reason: string;
}

export interface DeleteResult {
  deleted_count: number;
  total_bytes_freed: number;
  failed: FailedDeletion[];
}

export interface LogEntry {
  id: number;
  time: string;
  text: string;
  tone: 'neutral' | 'teal' | 'emerald' | 'amber' | 'coral' | 'muted';
}

export interface TransferState {
  activeOp: Operation | null;
  dbItems: TransferItem[];
  currentFile: string;
  currentBytes: number;
  currentTotal: number;
  currentSpeed: number;
  currentETA: number;
  overallBytes: number;
  overallTotal: number;
  completedCount: number;
  transferringCount: number;
  pendingCount: number;
  failedCount: number;
  statusText: string;
  logs: LogEntry[];
  verifiedItems: TransferItem[];
}

export type RemoteCheckStatus =
  | 'NEW'
  | 'EXACT_MATCH'
  | 'SIZE_CONFLICT'
  | 'DUPLICATE_OTHER_PATH';

export interface RemoteCheckResult {
  relative_path: string;
  status: RemoteCheckStatus;
  matched_path?: string;
  remote_size?: number;
  local_size: number;
  message?: string;
}

export interface ActiveOperationInfo {
  op: Operation & { pid?: number };
  alive: boolean;
  verified_count: number;
  failed_count: number;
  pending_count: number;
  total_items: number;
  current_file?: string;
  recent_logs?: string[];
}

export interface BridgeConfig {
  demo: boolean;
  binPath: string;
  passthroughArgs: string[];
}
