import { clickElementTool } from 'ag-ui-chat';

export const CLICK_ON_ELEMENT_TOOL = clickElementTool({
  description:
    'Click on an element in the page. The element is selected using the element id as selector. Only use when asked.',
  loadingMessage: 'Interacting with the UI',
});
