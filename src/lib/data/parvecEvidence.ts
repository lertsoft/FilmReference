export type EvidenceRightsStatus = "pending-review" | "cleared" | "link-only";

export interface ParvecEvidence {
  id: string;
  filmId: string;
  sourceId: "parvec-part-1";
  timestampSeconds: number;
  timestampLabel: string;
  deepLink: string;
  rawFile: string;
  cropFile: string;
  rawSha256: string;
  cropSha256: string;
  rawMimeType: "image/jpeg";
  cropMimeType: "image/jpeg";
  rawDimensions: { width: 1710; height: 975 };
  cropDimensions: { width: 1194; height: 670 };
  capturedAt: string;
  rightsStatus: EvidenceRightsStatus;
  publicPath?: string;
}

const videoUrl = "https://www.youtube.com/watch?v=AVFTtE-8C94";

function timestampLabel(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

const records = [
  ["cinestill_50d", 567, "c350eefd684cda14896e8e80e33b6c385fec515058b3afe363b9ca33f515dbbb", "972b4f51a68818c5a9119311001a471e24eb8c04750a5ce595b805d1194e5f82"],
  ["kodak_ektar_100", 645, "b54937c946996b643ad38696160d69443253abef942badcf2f0f36c8a4693faf", "dc64ab1b019f46994395c41c36a5e0f2617c3aeb6030cc40b0b75de09719b6dc"],
  ["film_onehundred_100", 708, "b0a424ca3a498c8d7e11244755f5947053f53767c4ab92908be103208657c948", "449d0e9c9a9744970ca0d3bd64d545b19da62d84bdde7aa50f40bb64aee82b85"],
  ["kodak_pro_image_100", 859, "3c8359091f9c3b50ae165efd8822bae71ace34fb340ab85606a07ab9d3c3bb3e", "3f35f9df5be70fc34ebfbe2f5300d642a5ec1e663d60e258bc2867ded3837f4a"],
  ["kodak_portra_160", 891, "f584b9cb2d41971701e25bdd96182e57dd85a06b2ce432808017104f9ee5f46f", "bd31890c4a83a35bac2d0507b274c010009e396b92be532148937eb0b51917a3"],
  ["kodak_colorplus_200", 964, "21d8aafc7f7d2cf4933eddb0d0c104a21063701a21ea17afad55f0024cdc8f49", "085b25bb6899727e1962591f633688e522224622cf07759db49b422fe82d83ef"],
  ["kodak_gold_200", 1042, "d2c15ba3d8a6f1ab49733e0090dda83933170019325a3e0e86edd358996ac680", "9fe7f29e22694f36843297e7ae5991e704dadabb8fc0f01e5056027f6cf19d33"],
  ["fujifilm_200", 1080, "e6adab651ec067860cec455f93258426eb8af6da43b546d084a5c0d2df4b6eb3", "d1768ad071b45dc80f49eb9ef21a465288fb0849b1101976c9fd7459d9180a5d"],
  ["harman_phoenix_200", 1220, "9bacbdf3dfd6ba2882439fb531b53c41d4d363f7cbd56bfc134d600343be1a2e", "dfe2fa5e0113072aa0a1717dc490b8e0640c1b95bd61dd66bf81b5013b28dca1"],
  ["kodak_portra_400", 1328, "12ddf466784841a672d8e00efbb0132a3de93891e1b29f9ce003084a1122868e", "d271f57468485438eca67ff078e5ceccc887edb44f60e89d4b09de3ef612e612"],
  ["kodak_ultramax_400", 1412, "3b8a2a726cdc6df4b0c089da545d37d29aed64724b5b43647b67a81e940149db", "ee418ecb39bcc6cf2f2f8d8342c868cf297b9d1bfc4f4201ac5a03cf70690bfe"],
  ["lomography_color_400", 1459, "6b8eca338a1daabfcd5482ca17b687e7706905d83af034236b424246aecd8bd2", "773bdd6c59bc688cf3794e725544880928f985be1c24acdcaebde2f36e4ae010"],
  ["lomochrome_color_92", 1560, "2bf285069c9e49c7b9b9d45367dd1d32894a70739db5ad5958af3d6ed5a85f45", "d71f94e7599b24ac7aa7c997f9a0301957e984282f47ca559221365415131db8"],
  ["cinestill_800t", 1624, "9ecec63b862061d9ae64302a899eca3e15bac24ce1f41793efb3385ac2be35a6", "002b1f6023c6dbe8654b6e64aaf480c12b88081fef164f7182842794ea3ce629"],
] as const;

export const parvecEvidence: ParvecEvidence[] = records.map(([filmId, timestampSeconds, rawSha256, cropSha256]) => ({
  id: `parvec-${filmId === "cinestill_800t" ? "candido_800t" : filmId}`,
  filmId: filmId === "cinestill_800t" ? "candido_800t" : filmId,
  sourceId: "parvec-part-1",
  timestampSeconds,
  timestampLabel: timestampLabel(timestampSeconds),
  deepLink: `${videoUrl}&t=${timestampSeconds}s`,
  rawFile: `research/parvec-part-1/raw/${filmId}-${timestampSeconds}s.jpg`,
  cropFile: `research/parvec-part-1/crops/${filmId}-${timestampSeconds}s.jpg`,
  rawSha256,
  cropSha256,
  rawMimeType: "image/jpeg",
  cropMimeType: "image/jpeg",
  rawDimensions: { width: 1710, height: 975 },
  cropDimensions: { width: 1194, height: 670 },
  capturedAt: "2026-08-13",
  rightsStatus: "pending-review",
}));

export const evidenceByFilmId = new Map(parvecEvidence.map((record) => [record.filmId, record]));
