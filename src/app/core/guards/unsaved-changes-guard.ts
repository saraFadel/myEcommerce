import { CanDeactivateFn } from '@angular/router';
import { ICanComponentDeActivate } from '../models/canDeactivate.model';

export const unsavedChangesGuard: CanDeactivateFn<ICanComponentDeActivate> = (component, currentRoute, currentState, nextState) => {
  return component.canDeactivate? component.canDeactivate() : true;
};
