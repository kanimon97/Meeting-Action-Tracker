import React from 'react';
import { ActionItem } from '../types';

interface ActionTableProps {
  actions: ActionItem[];
}

const ActionTable: React.FC<ActionTableProps> = ({ actions }) => {
  return (
    <div className="overflow-x-auto bg-white border-2 border-border">
      <table className="min-w-full divide-y-2 divide-border">
        <thead className="bg-accent">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-sm font-bold text-foreground uppercase tracking-wider w-1/3 font-mono">
              Owner
            </th>
            <th scope="col" className="px-6 py-3 text-left text-sm font-bold text-foreground uppercase tracking-wider font-mono">
              Task
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y-2 divide-border">
          {actions.map((item, index) => (
            <tr key={index}>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground align-top">
                {item.owner}
              </td>
              <td className="px-6 py-4 whitespace-normal text-sm text-foreground/80 align-top">
                {item.task}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ActionTable;