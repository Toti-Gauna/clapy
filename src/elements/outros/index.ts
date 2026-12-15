import type { AnyEntry } from "../../registry/types";
import { creditsEntry } from "./Credits";
import { endCardEntry } from "./EndCard";
import { followCtaEntry } from "./FollowCta";
import { logoResolveEntry } from "./LogoResolve";
import { signatureEntry } from "./Signature";

/** Entries of this category, in the order they appear in the docs. */
export const entries: AnyEntry[] = [signatureEntry, endCardEntry, followCtaEntry, creditsEntry, logoResolveEntry];
