import { DOCUMENT } from '@angular/common';
import { inject } from '@angular/core';
import { ChatTool } from '../service/tool.service';

export interface ClickElementToolOptions {
  // Business wording: which elements may be clicked and when.
  description: string;
  name?: string;
  loadingMessage?: string;
}

// Clicks an element found by its id.
export function clickElementTool(options: ClickElementToolOptions): ChatTool<{ selector: string }> {
  return {
    name: options.name ?? 'click_on_element',
    description: options.description,
    parameters: {
      type: 'object',
      properties: { selector: { type: 'string', description: 'The id of the element to click.' } },
      required: ['selector'],
      additionalProperties: false,
    },
    loadingMessage: options.loadingMessage,
    action: ({ selector }) => {
      const element = inject(DOCUMENT).getElementById(selector);
      if (!element) throw new Error('The requested element was not found');
      element.click();
      return { status: 'success' };
    },
  };
}
