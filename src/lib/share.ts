/** Where an article can be shared. "copy" copies the link; the rest open the network's own share window. */
export type ShareNetwork = "linkedin" | "x" | "facebook" | "whatsapp" | "email" | "copy";

/** The menu every site gets unless it passes its own list, in this order. */
export const DEFAULT_SHARE_NETWORKS: readonly ShareNetwork[] = [
  "linkedin",
  "x",
  "facebook",
  "whatsapp",
  "email",
  "copy",
];

export const SHARE_NETWORK_LABELS: Record<ShareNetwork, string> = {
  linkedin: "LinkedIn",
  x: "X",
  facebook: "Facebook",
  whatsapp: "WhatsApp",
  email: "Email",
  copy: "Copy link",
};

/** Where ArticleLayout puts the share menu: above the body, below it, or both. */
export type SharePosition = "top" | "bottom" | "both";

/** ArticleLayout's `share` prop. `false` there removes the share menu from the page. */
export interface ShareOptions {
  /** Default "both": one menu between the header and the body, one after the body. */
  position?: SharePosition;
  /** Networks in the menu, in order. Default DEFAULT_SHARE_NETWORKS. */
  networks?: readonly ShareNetwork[];
  /** Text on the button. Default "Share". */
  label?: string;
  /** Shown after the link is copied. Default "Link copied". */
  copiedLabel?: string;
}

export interface ShareLink {
  network: ShareNetwork;
  label: string;
  /** Share URL. Empty for "copy", which is a button, not a link. */
  href: string;
}

const enc = encodeURIComponent;

/**
 * The share URL of one network for a page. Instagram has no web share URL; on
 * phones the menu's button opens the system share sheet, which lists it.
 */
export function shareHref(network: ShareNetwork, url: string, title: string): string {
  switch (network) {
    case "linkedin":
      return `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`;
    case "x":
      return `https://x.com/intent/tweet?url=${enc(url)}&text=${enc(title)}`;
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`;
    case "whatsapp":
      return `https://wa.me/?text=${enc(`${title} ${url}`)}`;
    case "email":
      return `mailto:?subject=${enc(title)}&body=${enc(url)}`;
    case "copy":
      return "";
  }
}

/** Menu entries for a page: unknown names and repeats are dropped, order is kept. */
export function shareLinks(
  url: string,
  title: string,
  networks: readonly ShareNetwork[] = DEFAULT_SHARE_NETWORKS,
): ShareLink[] {
  const seen = new Set<string>();
  const links: ShareLink[] = [];
  for (const network of networks) {
    if (!(network in SHARE_NETWORK_LABELS) || seen.has(network)) continue;
    seen.add(network);
    links.push({ network, label: SHARE_NETWORK_LABELS[network], href: shareHref(network, url, title) });
  }
  return links;
}
