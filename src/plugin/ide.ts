// The part of the flamapy IDE's plugin API that this plugin uses. The package with the
// types (@flamapy/ide-plugin-api) is not on npm; the contract is in
// https://github.com/flamapy/flamapy-ide/blob/develop/docs/plugin-authoring.md
import type { ComponentType } from "react";

export interface Disposable {
  dispose(): void;
}

/** A feature as the engine of the IDE sends it. */
export interface TreeNode {
  name: string;
  attributes: {
    isAbstract: boolean;
    featureType: string;
    isMultifeature: boolean;
    featureCardinality: { min: number; max: number };
    attributes: { name: string; value: string }[];
    /** How `children` are grouped, in the same order: `size` in each one. */
    relations?: { min: number; max: number; size: number }[];
  };
  children?: TreeNode[];
}

/** The service `flamapy.engine.analysis`. */
export interface Analysis {
  readonly validation: { valid: boolean } | null;
  onValidationChange(listener: () => void): Disposable;
  ensureValidated(): Promise<{ valid: boolean } | null>;
  getFeatureTree(): Promise<unknown>;
}

export interface PluginContext {
  shell: {
    documents: { getText(): string };
    views: {
      register(view: {
        id: string;
        title: string;
        order?: number;
        component: ComponentType;
        onBeforeOpen?(): Promise<{ ok: boolean; message?: string }>;
      }): Disposable;
    };
    files: { save(name: string, data: Blob): void | Promise<void> };
  };
  services: { get<T>(id: string): T };
  settings: {
    get<T>(key: string, fallback: T): T;
    set<T>(key: string, value: T): void;
  };
  subscriptions: Disposable[];
}
