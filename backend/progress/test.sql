-- Test only a synthetic receipt, and roll back the entire fixture.
begin;
do $$
declare
 rid uuid:=gen_random_uuid();
 staff uuid:=(select user_id from fratelli_visits.managers limit 1);
 eta date:=(now() at time zone 'Africa/Cairo')::date+7;
 step integer;
 snapshot jsonb;
begin
 if staff is null then raise exception 'manager fixture required'; end if;
 insert into fratelli_visits.requests(id,token_hash,payload_hash,origin_hash,customer,phone,city,project,brief,preferred,period)
 values(rid,rid::text,'test','test','Test','0000000000','QA','Kitchen','internal',eta,1);
 if fratelli_visits.advance(rid,staff,0,1,eta)<>0 then raise exception 'pending';end if;
 update fratelli_visits.requests set state='completed',team='QA',slot=1,scheduled=eta-7 where id=rid;
 begin
 perform fratelli_visits.advance(rid,gen_random_uuid(),0,1,eta);
 raise exception 'non manager';
 exception when insufficient_privilege then null;end;
 if fratelli_visits.advance(rid,staff,0,2,eta)<>0 then raise exception 'skip';end if;
 for step in 1..6 loop
 if fratelli_visits.advance(rid,staff,step-1,step,eta)<>step then raise exception 'step';end if;
 if fratelli_visits.advance(rid,staff,step-1,step-1,null)<>0 then raise exception 'stale';end if;
 snapshot:=fratelli_visits.timeline(rid)-'revision';
 if jsonb_array_length(snapshot->'dates')<>step or snapshot-'dates'-'estimated'<>'{}'::jsonb then raise exception 'projection';end if;
 end loop;
 if snapshot->>'estimated' is not null then raise exception 'eta';end if;
 if fratelli_visits.advance(rid,staff,6,5,eta)<>7 then raise exception 'correction';end if;
 if fratelli_visits.advance(rid,staff,7,5,eta+1)<>8 then raise exception 'date';end if;
 if fratelli_visits.advance(rid,staff,8,5,eta-10)<>0 then raise exception 'past';end if;
 if fratelli_visits.timeline(gen_random_uuid()) is not null then raise exception 'isolation';end if;
end $$;
rollback;
