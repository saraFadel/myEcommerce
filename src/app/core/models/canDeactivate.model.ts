export interface ICanComponentDeActivate{
    canDeactivate:() => boolean | Promise<boolean>;
}