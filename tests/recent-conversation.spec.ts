import {test,expect} from '@playwright/test';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import RecentConversation from '../components/RecentConversation';
test('recent conversation renders ordered escaped turns and questions',()=>{const html=renderToStaticMarkup(React.createElement(RecentConversation,{thread:[{request:'Change <script>',questions:['Which hours?']},{request:'No change',questions:[]}]}));expect(html).toContain('Recent conversation');expect(html).toContain('Change &lt;script&gt;');expect(html).toContain('AI questions:');expect(html).toContain('Which hours?');expect(html.indexOf('Change')).toBeLessThan(html.indexOf('No change'));expect(html).toContain('Cleared when the draft changes.');});
test('empty conversation renders nothing',()=>{expect(renderToStaticMarkup(React.createElement(RecentConversation,{thread:[]}))).toBe('');});